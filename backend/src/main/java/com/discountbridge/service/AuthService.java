package com.discountbridge.service;

import com.discountbridge.dto.request.LoginRequest;
import com.discountbridge.dto.request.RegisterRequest;
import com.discountbridge.dto.request.UpdateProfileRequest;
import com.discountbridge.dto.response.AuthResponse;
import com.discountbridge.entity.PasswordResetToken;
import com.discountbridge.entity.RefreshToken;
import com.discountbridge.entity.User;
import com.discountbridge.exception.ResourceNotFoundException;
import com.discountbridge.repository.PasswordResetTokenRepository;
import com.discountbridge.repository.RefreshTokenRepository;
import com.discountbridge.repository.UserRepository;
import com.discountbridge.security.JwtTokenProvider;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Collections;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    @Value("${app.jwt.refresh-expiration-ms}")
    private long refreshExpirationMs;

    @Value("${app.jwt.expiration-ms}")
    private long jwtExpirationMs;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    @Value("${app.google.allow-dev-tokens:false}")
    private boolean allowDevGoogleTokens;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match.");
        }

        User user = User.builder()
                .email(request.getEmail().toLowerCase().trim())
                .fullName(request.getFullName().trim())
                .mobileNumber(request.getMobileNumber())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .emailVerified(false)
                .onboardingCompleted(false)
                .build();

        userRepository.save(user);
        log.info("New user registered: {}", user.getEmail());

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase().trim(),
                        request.getPassword()
                )
        );
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse googleAuth(String idToken) {
        // Verify Google ID token and extract user info
        // For development: accept any token with format "dev:{email}:{name}"
        // Production: use Google OAuth2 library to verify properly
        GoogleUserInfo googleUser = verifyGoogleToken(idToken);

        User user = userRepository.findByEmail(googleUser.email()).orElseGet(() -> {
            User newUser = User.builder()
                    .email(googleUser.email())
                    .fullName(googleUser.name())
                    .profilePictureUrl(googleUser.picture())
                    .emailVerified(true)
                    .onboardingCompleted(false)
                    .build();
            return userRepository.save(newUser);
        });

        // Update profile picture if changed
        if (googleUser.picture() != null && !googleUser.picture().equals(user.getProfilePictureUrl())) {
            user.setProfilePictureUrl(googleUser.picture());
            userRepository.save(user);
        }

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse refreshToken(String refreshToken) {
        String tokenHash = hashToken(refreshToken);
        RefreshToken stored = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid refresh token."));

        if (stored.isRevoked() || stored.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Refresh token expired or revoked.");
        }

        User user = stored.getUser();
        if (!user.isActive()) {
            throw new IllegalArgumentException("Account is inactive.");
        }

        String newAccessToken = jwtTokenProvider.generateTokenForEmail(user.getEmail());
        return AuthResponse.builder()
                .tokens(AuthResponse.TokenDto.builder()
                        .accessToken(newAccessToken)
                        .refreshToken(refreshToken)
                        .tokenType("Bearer")
                        .expiresIn(jwtExpirationMs)
                        .build())
                .build();
    }

    @Transactional
    public void logout(String refreshToken) {
        String tokenHash = hashToken(refreshToken);
        refreshTokenRepository.findByTokenHash(tokenHash)
                .ifPresent(t -> {
                    t.setRevoked(true);
                    refreshTokenRepository.save(t);
                });
    }

    @Transactional
    public void forgotPassword(String email) {
        // Always return success to prevent user enumeration
        userRepository.findByEmail(email.toLowerCase().trim()).ifPresent(user -> {
            String token = UUID.randomUUID().toString();
            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .user(user)
                    .tokenHash(hashToken(token))
                    .expiresAt(Instant.now().plusSeconds(3600))
                    .build();
            passwordResetTokenRepository.save(resetToken);
            emailService.sendPasswordResetEmail(user.getEmail(), token);
        });
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        String tokenHash = hashToken(token);
        PasswordResetToken resetToken = passwordResetTokenRepository
                .findByTokenHashAndUsedFalse(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired reset token."));

        if (resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Reset token has expired.");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        // Revoke all refresh tokens for security
        refreshTokenRepository.revokeAllUserTokens(user.getId());
    }

    @Transactional
    public User completeOnboarding(String userId, boolean hasCard) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setOnboardingCompleted(true);
        return userRepository.save(user);
    }

    @Transactional
    public User updateProfile(String userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setFullName(request.getFullName().trim());
        user.setMobileNumber(StringUtils.hasText(request.getMobileNumber())
                ? request.getMobileNumber().trim()
                : null);
        return userRepository.save(user);
    }

    public AuthResponse.UserDto toUserDtoPublic(User user) {
        return toUserDto(user);
    }

    // ---- Private helpers ----

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtTokenProvider.generateToken(user);
        String rawRefreshToken = UUID.randomUUID().toString();

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .tokenHash(hashToken(rawRefreshToken))
                .expiresAt(Instant.now().plusMillis(refreshExpirationMs))
                .build();
        refreshTokenRepository.save(refreshToken);

        return AuthResponse.builder()
                .user(toUserDto(user))
                .tokens(AuthResponse.TokenDto.builder()
                        .accessToken(accessToken)
                        .refreshToken(rawRefreshToken)
                        .tokenType("Bearer")
                        .expiresIn(jwtExpirationMs)
                        .build())
                .build();
    }

    private AuthResponse.UserDto toUserDto(User user) {
        return AuthResponse.UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .mobileNumber(user.getMobileNumber())
                .profilePicture(user.getProfilePictureUrl())
                .emailVerified(user.isEmailVerified())
                .onboardingCompleted(user.isOnboardingCompleted())
                .roles(user.getRoles())
                .createdAt(user.getCreatedAt().toString())
                .build();
    }

    public String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException("Failed to hash token", e);
        }
    }

    private GoogleUserInfo verifyGoogleToken(String idToken) {
        // Development/test stub: only allowed when explicitly enabled
        if (allowDevGoogleTokens && idToken.startsWith("dev:")) {
            String[] parts = idToken.substring(4).split(":", 3);
            if (parts.length == 0 || parts[0].isBlank()) {
                throw new IllegalArgumentException("Invalid development Google token format.");
            }
            return new GoogleUserInfo(
                    parts[0].toLowerCase().trim(),
                    parts.length > 1 && !parts[1].isBlank() ? parts[1].trim() : "Google User",
                    parts.length > 2 && !parts[2].isBlank() ? parts[2].trim() : null
            );
        }

        if (!StringUtils.hasText(googleClientId)) {
            throw new IllegalArgumentException(
                    "Google OAuth is not configured. Set GOOGLE_CLIENT_ID in environment variables."
            );
        }

        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken verifiedToken = verifier.verify(idToken);
            if (verifiedToken == null) {
                throw new IllegalArgumentException("Invalid Google ID token.");
            }

            GoogleIdToken.Payload payload = verifiedToken.getPayload();
            String email = payload.getEmail();
            if (!StringUtils.hasText(email) || Boolean.FALSE.equals(payload.getEmailVerified())) {
                throw new IllegalArgumentException("Google account email is not verified.");
            }

            String name = (String) payload.get("name");
            String picture = (String) payload.get("picture");
            return new GoogleUserInfo(
                    email.toLowerCase().trim(),
                    StringUtils.hasText(name) ? name : email,
                    picture
            );
        } catch (IllegalArgumentException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Google ID token verification failed: {}", ex.getMessage());
            throw new IllegalArgumentException("Failed to verify Google ID token.");
        }
    }

    private record GoogleUserInfo(String email, String name, String picture) {}
}
