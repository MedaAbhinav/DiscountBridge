package com.discountbridge;

import com.discountbridge.entity.PasswordResetToken;
import com.discountbridge.entity.User;
import com.discountbridge.repository.PasswordResetTokenRepository;
import com.discountbridge.repository.RefreshTokenRepository;
import com.discountbridge.repository.UserRepository;
import com.discountbridge.service.AuthService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private AuthService authService;

    @BeforeEach
    void cleanDb() {
        passwordResetTokenRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
    }

    private JsonNode registerUser(String email, String password) throws Exception {
        Map<String, Object> body = Map.of(
                "fullName", "Test User",
                "email", email,
                "password", password,
                "confirmPassword", password,
                "mobileNumber", "+919876543210",
                "acceptTerms", true
        );
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.email").value(email.toLowerCase()))
                .andExpect(jsonPath("$.tokens.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.tokens.refreshToken").isNotEmpty())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    @Test
    void healthEndpointReturnsUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void registerLoginMeAndDuplicateRejected() throws Exception {
        JsonNode registered = registerUser("alice@example.com", "StrongPass1!");
        String accessToken = registered.get("tokens").get("accessToken").asText();

        // Duplicate registration rejected
        Map<String, Object> dupBody = Map.of(
                "fullName", "Alice Again",
                "email", "alice@example.com",
                "password", "StrongPass1!",
                "confirmPassword", "StrongPass1!",
                "mobileNumber", "+919876543210",
                "acceptTerms", true
        );
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dupBody)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("An account with this email already exists."));

        // Password mismatch rejected
        Map<String, Object> mismatchBody = Map.of(
                "fullName", "Bob",
                "email", "bob@example.com",
                "password", "StrongPass1!",
                "confirmPassword", "Different1!",
                "mobileNumber", "+919876543210",
                "acceptTerms", true
        );
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(mismatchBody)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Passwords do not match."));

        // Valid login
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "alice@example.com",
                                "password", "StrongPass1!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokens.accessToken").isNotEmpty());

        // Wrong password login -> 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "alice@example.com",
                                "password", "WrongPass!"
                        ))))
                .andExpect(status().isUnauthorized());

        // GET /api/auth/me authenticated -> 200
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.onboardingCompleted").value(false));

        // GET /api/auth/me unauthenticated -> 401
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refreshAndLogoutRevokeToken() throws Exception {
        JsonNode registered = registerUser("refresh@example.com", "StrongPass1!");
        String refreshToken = registered.get("tokens").get("refreshToken").asText();

        // Refresh returns new access token
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty());

        // Logout revokes refresh token
        mockMvc.perform(post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isNoContent());

        // Subsequent refresh fails
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Refresh token expired or revoked."));
    }

    @Test
    void onboardingAndProfileRequireAuthAndUpdateUser() throws Exception {
        // Unauthenticated requests return 401 (no NPE / 500)
        mockMvc.perform(post("/api/auth/complete-onboarding")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"hasCard\":true}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/auth/profile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"No Auth\",\"mobileNumber\":\"+919876543210\"}"))
                .andExpect(status().isUnauthorized());

        JsonNode registered = registerUser("profile@example.com", "StrongPass1!");
        String accessToken = registered.get("tokens").get("accessToken").asText();

        mockMvc.perform(post("/api/auth/complete-onboarding")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"hasCard\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.onboardingCompleted").value(true));

        mockMvc.perform(put("/api/auth/profile")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Updated Name",
                                "mobileNumber", "+919999988888"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Updated Name"))
                .andExpect(jsonPath("$.mobileNumber").value("+919999988888"));
    }

    @Test
    void forgotAndResetPasswordFlowRevokesExistingRefreshTokens() throws Exception {
        JsonNode registered = registerUser("reset@example.com", "OldPassword1!");
        String refreshToken = registered.get("tokens").get("refreshToken").asText();

        // Unknown email still returns 200 to prevent enumeration
        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", "unknown@example.com"))))
                .andExpect(status().isOk());

        // Create known reset token for test user
        User user = userRepository.findByEmail("reset@example.com").orElseThrow();
        String rawResetToken = UUID.randomUUID().toString();
        passwordResetTokenRepository.save(PasswordResetToken.builder()
                .user(user)
                .tokenHash(authService.hashToken(rawResetToken))
                .expiresAt(Instant.now().plusSeconds(3600))
                .build());

        // Reset password
        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "token", rawResetToken,
                                "newPassword", "NewPassword2!"
                        ))))
                .andExpect(status().isOk());

        // Reusing reset token fails
        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "token", rawResetToken,
                                "newPassword", "AnotherPass3!"
                        ))))
                .andExpect(status().isBadRequest());

        // Old password fails, new password works
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "reset@example.com",
                                "password", "OldPassword1!"
                        ))))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "reset@example.com",
                                "password", "NewPassword2!"
                        ))))
                .andExpect(status().isOk());

        // Old refresh token was revoked during password reset
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void googleAuthDevStubWorksOnlyWhenEnabledInTestProfile() throws Exception {
        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "idToken", "dev:guser@example.com:Google Tester"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value("guser@example.com"))
                .andExpect(jsonPath("$.user.fullName").value("Google Tester"))
                .andExpect(jsonPath("$.user.emailVerified").value(true))
                .andExpect(jsonPath("$.tokens.accessToken").isNotEmpty());

        assertThat(userRepository.existsByEmail("guser@example.com")).isTrue();
    }
}
