package com.discountbridge;

import com.discountbridge.entity.Bank;
import com.discountbridge.repository.BankRepository;
import com.discountbridge.repository.CardRepository;
import com.discountbridge.repository.PasswordResetTokenRepository;
import com.discountbridge.repository.RefreshTokenRepository;
import com.discountbridge.repository.UserRepository;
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

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CardIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CardRepository cardRepository;

    @Autowired
    private BankRepository bankRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private UserRepository userRepository;

    private Bank hdfc;
    private Bank icici;

    @BeforeEach
    void setup() {
        cardRepository.deleteAll();
        passwordResetTokenRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
        bankRepository.deleteAll();

        hdfc = bankRepository.save(Bank.builder()
                .name("HDFC Bank")
                .code("HDFC")
                .active(true)
                .build());
        icici = bankRepository.save(Bank.builder()
                .name("ICICI Bank")
                .code("ICICI")
                .active(true)
                .build());
    }

    private String registerAndGetToken(String email) throws Exception {
        Map<String, Object> body = Map.of(
                "fullName", "Card Owner",
                "email", email,
                "password", "StrongPass1!",
                "confirmPassword", "StrongPass1!",
                "mobileNumber", "+919876543210",
                "acceptTerms", true
        );
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.get("tokens").get("accessToken").asText();
    }

    private JsonNode createCard(String token, String bankId, String category, String variant,
                                String maskedId, List<String> platforms, double limit, boolean available) throws Exception {
        Map<String, Object> body = Map.of(
                "bankId", bankId,
                "category", category,
                "variant", variant,
                "maskedIdentifier", maskedId,
                "supportedPlatforms", platforms,
                "offerInfo", "10% instant discount",
                "simulatedLimit", limit,
                "isAvailable", available
        );
        MvcResult result = mockMvc.perform(post("/api/cards")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    @Test
    void banksEndpointIsPublicAndCardEndpointsRequireAuth() throws Exception {
        mockMvc.perform(get("/api/banks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].isActive").value(true));

        mockMvc.perform(get("/api/cards/my"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/cards/search"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/cards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createCardRejectsRealCardNumbersAndInvalidInput() throws Exception {
        String token = registerAndGetToken("validator@example.com");

        // Reject unmasked 16-digit card number
        Map<String, Object> realNumberBody = Map.of(
                "bankId", hdfc.getId(),
                "category", "CREDIT",
                "variant", "Regalia Gold",
                "maskedIdentifier", "4111-1111-1111-1234",
                "supportedPlatforms", List.of("AMAZON")
        );
        mockMvc.perform(post("/api/cards")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(realNumberBody)))
                .andExpect(status().isBadRequest());

        // Reject missing platforms
        Map<String, Object> emptyPlatformsBody = Map.of(
                "bankId", hdfc.getId(),
                "category", "CREDIT",
                "variant", "Regalia Gold",
                "maskedIdentifier", "XXXX-XXXX-XXXX-1234",
                "supportedPlatforms", List.of()
        );
        mockMvc.perform(post("/api/cards")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(emptyPlatformsBody)))
                .andExpect(status().isBadRequest());

        // Reject invalid category
        Map<String, Object> invalidCatBody = Map.of(
                "bankId", hdfc.getId(),
                "category", "PREPAID",
                "variant", "Regalia Gold",
                "maskedIdentifier", "XXXX-XXXX-XXXX-1234",
                "supportedPlatforms", List.of("AMAZON")
        );
        mockMvc.perform(post("/api/cards")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidCatBody)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void cardCrudAndObjectLevelAuthorization() throws Exception {
        String aliceToken = registerAndGetToken("alice.card@example.com");
        String bobToken = registerAndGetToken("bob.card@example.com");

        JsonNode card = createCard(aliceToken, hdfc.getId(), "CREDIT", "Regalia Gold",
                "XXXX-XXXX-XXXX-1001", List.of("AMAZON", "FLIPKART"), 150000, true);
        String cardId = card.get("id").asText();
        assertThat(card.get("isAvailable").asBoolean()).isTrue();
        assertThat(card.get("isDemo").asBoolean()).isFalse();

        // Alice sees her card; Bob sees none
        mockMvc.perform(get("/api/cards/my")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].variant").value("Regalia Gold"));

        mockMvc.perform(get("/api/cards/my")
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        // Bob cannot update, toggle, or delete Alice's card -> 403
        Map<String, Object> updateBody = Map.of(
                "bankId", icici.getId(),
                "category", "DEBIT",
                "variant", "Hacked",
                "maskedIdentifier", "XXXX-XXXX-XXXX-9999",
                "supportedPlatforms", List.of("MYNTRA")
        );
        mockMvc.perform(put("/api/cards/" + cardId)
                        .header("Authorization", "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateBody)))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/cards/" + cardId + "/availability")
                        .header("Authorization", "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"isAvailable\":false}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/cards/" + cardId)
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isForbidden());

        // Alice can toggle availability
        mockMvc.perform(patch("/api/cards/" + cardId + "/availability")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"isAvailable\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isAvailable").value(false));

        // Alice can update her card
        Map<String, Object> validUpdate = Map.of(
                "bankId", hdfc.getId(),
                "category", "CREDIT",
                "variant", "Infinia Metal",
                "maskedIdentifier", "XXXX-XXXX-XXXX-1002",
                "supportedPlatforms", List.of("AMAZON", "MYNTRA"),
                "offerInfo", "12% instant discount",
                "simulatedLimit", 250000
        );
        mockMvc.perform(put("/api/cards/" + cardId)
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validUpdate)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.variant").value("Infinia Metal"))
                .andExpect(jsonPath("$.simulatedLimit").value(250000));

        // Alice can delete her card; missing card -> 404
        mockMvc.perform(delete("/api/cards/" + cardId)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/cards/" + cardId)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void searchFiltersAccuratelyAndNeverExposesPii() throws Exception {
        String user1 = registerAndGetToken("holder1@example.com");
        String user2 = registerAndGetToken("holder2@example.com");
        String seeker = registerAndGetToken("seeker@example.com");

        // Two distinct available cardholders with HDFC Regalia Gold
        createCard(user1, hdfc.getId(), "CREDIT", "Regalia Gold",
                "XXXX-XXXX-XXXX-2001", List.of("AMAZON", "FLIPKART"), 150000, true);
        createCard(user2, hdfc.getId(), "CREDIT", "Regalia Gold",
                "XXXX-XXXX-XXXX-2002", List.of("FLIPKART", "MYNTRA"), 180000, true);
        // Unavailable ICICI debit card
        createCard(user1, icici.getId(), "DEBIT", "Coral Debit",
                "XXXX-XXXX-XXXX-2003", List.of("AMAZON"), 40000, false);

        // Filter by bank=HDFC
        MvcResult bankResult = mockMvc.perform(get("/api/cards/search")
                        .param("bank", "HDFC")
                        .header("Authorization", "Bearer " + seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[0].cardholderCount").value(2))
                .andReturn();

        String rawJson = bankResult.getResponse().getContentAsString();
        assertThat(rawJson).doesNotContain("holder1@example.com");
        assertThat(rawJson).doesNotContain("holder2@example.com");
        assertThat(rawJson).doesNotContain("userId");
        assertThat(rawJson).doesNotContain("maskedIdentifier");
        assertThat(rawJson).doesNotContain("mobileNumber");
        assertThat(rawJson).doesNotContain("fullName");

        // Filter by platform=MYNTRA
        mockMvc.perform(get("/api/cards/search")
                        .param("platform", "MYNTRA")
                        .header("Authorization", "Bearer " + seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        // Filter by available=true + minLimit
        mockMvc.perform(get("/api/cards/search")
                        .param("available", "true")
                        .param("minLimit", "170000")
                        .header("Authorization", "Bearer " + seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].simulatedLimit").value(180000.0));

        // Filter by category=DEBIT + available=false
        mockMvc.perform(get("/api/cards/search")
                        .param("category", "DEBIT")
                        .param("available", "false")
                        .header("Authorization", "Bearer " + seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].bankCode").value("ICICI"));
    }
}
