package com.discountbridge;

import com.discountbridge.entity.Bank;
import com.discountbridge.repository.*;
import com.discountbridge.service.MatchingService;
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
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RequestAndMatchingIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private MatchingService matchingService;

    @Autowired private NotificationRepository notificationRepository;
    @Autowired private RequestAllocationRepository allocationRepository;
    @Autowired private RequestRecipientRepository recipientRepository;
    @Autowired private DiscountRequestRepository requestRepository;
    @Autowired private CardRepository cardRepository;
    @Autowired private BankRepository bankRepository;
    @Autowired private PasswordResetTokenRepository passwordResetTokenRepository;
    @Autowired private RefreshTokenRepository refreshTokenRepository;
    @Autowired private UserRepository userRepository;

    private Bank hdfc;
    private Bank icici;

    @BeforeEach
    void setup() {
        notificationRepository.deleteAll();
        allocationRepository.deleteAll();
        recipientRepository.deleteAll();
        requestRepository.deleteAll();
        cardRepository.deleteAll();
        passwordResetTokenRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
        bankRepository.deleteAll();

        hdfc = bankRepository.save(Bank.builder().name("HDFC Bank").code("HDFC").active(true).build());
        icici = bankRepository.save(Bank.builder().name("ICICI Bank").code("ICICI").active(true).build());
    }

    private record AuthUser(String id, String token) {}

    private AuthUser registerUser(String name, String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", name,
                                "email", email,
                                "password", "StrongPass1!",
                                "confirmPassword", "StrongPass1!",
                                "mobileNumber", "+919876543210",
                                "acceptTerms", true
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return new AuthUser(
                root.get("user").get("id").asText(),
                root.get("tokens").get("accessToken").asText()
        );
    }

    private void addCard(String token, String bankId, String variant, String last4, List<String> platforms, double limit, boolean available) throws Exception {
        mockMvc.perform(post("/api/cards")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "bankId", bankId,
                                "category", "CREDIT",
                                "variant", variant,
                                "maskedIdentifier", "XXXX-XXXX-XXXX-" + last4,
                                "supportedPlatforms", platforms,
                                "offerInfo", "12% instant discount",
                                "simulatedLimit", limit,
                                "isAvailable", available
                        ))))
                .andExpect(status().isCreated());
    }

    private JsonNode createSampleRequest(String token) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/requests")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "platform", "FLIPKART",
                                "productName", "Smartphone Pro 5G",
                                "bankId", hdfc.getId(),
                                "cardType", "CREDIT",
                                "originalPrice", 25000,
                                "bankDiscount", 3000,
                                "notes", "Festival offer"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString());
    }

    @Test
    void commissionPreviewMatchesExactThreePartySplitExample() throws Exception {
        AuthUser user = registerUser("Alice Customer", "alice.comm@example.com");

        mockMvc.perform(post("/api/requests/preview")
                        .header("Authorization", "Bearer " + user.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "originalPrice", 25000,
                                "bankDiscount", 3000
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.originalPrice").value(25000.00))
                .andExpect(jsonPath("$.bankDiscount").value(3000.00))
                .andExpect(jsonPath("$.discountedPrice").value(22000.00))
                .andExpect(jsonPath("$.cardholderCommission").value(600.00))
                .andExpect(jsonPath("$.platformCommission").value(300.00))
                .andExpect(jsonPath("$.customerNetSavings").value(2100.00))
                .andExpect(jsonPath("$.totalPayable").value(22900.00));

        // Reject discount >= original price
        mockMvc.perform(post("/api/requests/preview")
                        .header("Authorization", "Bearer " + user.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "originalPrice", 5000,
                                "bankDiscount", 5000
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void matchingExcludesOwnCardPausedAndWrongBankAndCreatesNotifications() throws Exception {
        AuthUser customer = registerUser("Priya Customer", "priya@example.com");
        AuthUser holder1 = registerUser("Ravi Holder", "ravi@example.com");
        AuthUser holder2 = registerUser("Sita Holder", "sita@example.com");
        AuthUser pausedHolder = registerUser("Kiran Paused", "kiran@example.com");
        AuthUser iciciHolder = registerUser("Vijay ICICI", "vijay@example.com");

        // Customer's own eligible card must be excluded
        addCard(customer.token(), hdfc.getId(), "Regalia", "1001", List.of("FLIPKART"), 100000, true);
        // Eligible holders
        addCard(holder1.token(), hdfc.getId(), "Millennia", "1002", List.of("AMAZON", "FLIPKART"), 100000, true);
        addCard(holder2.token(), hdfc.getId(), "Infinia", "1003", List.of("FLIPKART"), 150000, true);
        // Paused HDFC holder
        addCard(pausedHolder.token(), hdfc.getId(), "Regalia", "1004", List.of("FLIPKART"), 100000, false);
        // Wrong bank holder
        addCard(iciciHolder.token(), icici.getId(), "Sapphiro", "1005", List.of("FLIPKART"), 100000, true);

        JsonNode req = createSampleRequest(customer.token());
        String requestId = req.get("id").asText();

        assertThat(req.get("status").asText()).isEqualTo("REQUEST_SENT");
        assertThat(req.get("matchedCardholders").asInt()).isEqualTo(2);
        assertThat(req.get("totalPayable").decimalValue()).isEqualByComparingTo("22900.00");

        // Matched holders see the incoming request and have 1 unread notification
        mockMvc.perform(get("/api/requests/incoming")
                        .header("Authorization", "Bearer " + holder1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(requestId))
                .andExpect(jsonPath("$.content[0].customerName").value("Priya"));

        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", "Bearer " + holder1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(1));

        // Paused and ICICI holders have 0 incoming requests and 0 notifications
        mockMvc.perform(get("/api/requests/incoming")
                        .header("Authorization", "Bearer " + pausedHolder.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        mockMvc.perform(get("/api/requests/incoming")
                        .header("Authorization", "Bearer " + iciciHolder.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        // First holder accepts -> 200
        mockMvc.perform(post("/api/requests/" + requestId + "/accept")
                        .header("Authorization", "Bearer " + holder1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.viewerIsAllocatedCardholder").value(true));

        // Second holder tries to accept -> 409 Conflict
        mockMvc.perform(post("/api/requests/" + requestId + "/accept")
                        .header("Authorization", "Bearer " + holder2.token()))
                .andExpect(status().isConflict());

        // Unrelated user cannot view or accept -> 403 Forbidden
        mockMvc.perform(get("/api/requests/" + requestId)
                        .header("Authorization", "Bearer " + iciciHolder.token()))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/requests/" + requestId + "/accept")
                        .header("Authorization", "Bearer " + iciciHolder.token()))
                .andExpect(status().isForbidden());

        // Customer received acceptance notification
        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", "Bearer " + customer.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(1));
    }

    @Test
    void concurrentAcceptAllowsExactlyOneWinner() throws Exception {
        AuthUser customer = registerUser("Cust Race", "race.cust@example.com");
        AuthUser holder1 = registerUser("Race One", "race.1@example.com");
        AuthUser holder2 = registerUser("Race Two", "race.2@example.com");

        addCard(holder1.token(), hdfc.getId(), "Regalia", "2001", List.of("FLIPKART"), 100000, true);
        addCard(holder2.token(), hdfc.getId(), "Infinia", "2002", List.of("FLIPKART"), 100000, true);

        JsonNode req = createSampleRequest(customer.token());
        String requestId = req.get("id").asText();

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch startGate = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        AtomicInteger failures = new AtomicInteger();

        Callable<Void> task1 = () -> {
            startGate.await();
            try {
                matchingService.acceptRequest(holder1.id(), requestId);
                successes.incrementAndGet();
            } catch (Exception ex) {
                failures.incrementAndGet();
            }
            return null;
        };
        Callable<Void> task2 = () -> {
            startGate.await();
            try {
                matchingService.acceptRequest(holder2.id(), requestId);
                successes.incrementAndGet();
            } catch (Exception ex) {
                failures.incrementAndGet();
            }
            return null;
        };

        Future<Void> f1 = pool.submit(task1);
        Future<Void> f2 = pool.submit(task2);
        startGate.countDown();
        f1.get(10, TimeUnit.SECONDS);
        f2.get(10, TimeUnit.SECONDS);
        pool.shutdown();

        assertThat(successes.get()).isEqualTo(1);
        assertThat(failures.get()).isEqualTo(1);
        assertThat(allocationRepository.count()).isEqualTo(1);
    }

    @Test
    void declineCancelAndNotificationPermissions() throws Exception {
        AuthUser customer = registerUser("Cust Flow", "flow.cust@example.com");
        AuthUser holder = registerUser("Holder Flow", "flow.holder@example.com");
        AuthUser outsider = registerUser("Outsider", "outsider@example.com");

        addCard(holder.token(), hdfc.getId(), "Millennia", "3001", List.of("FLIPKART"), 100000, true);

        JsonNode req = createSampleRequest(customer.token());
        String requestId = req.get("id").asText();

        // Outsider cannot cancel customer's request
        mockMvc.perform(post("/api/requests/" + requestId + "/cancel")
                        .header("Authorization", "Bearer " + outsider.token()))
                .andExpect(status().isForbidden());

        // Holder can decline
        mockMvc.perform(post("/api/requests/" + requestId + "/decline")
                        .header("Authorization", "Bearer " + holder.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recipientResponse").value("DECLINED"));

        // Customer cancels request
        mockMvc.perform(post("/api/requests/" + requestId + "/cancel")
                        .header("Authorization", "Bearer " + customer.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Notification ownership check
        MvcResult notifRes = mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + holder.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andReturn();
        String notifId = objectMapper.readTree(notifRes.getResponse().getContentAsString())
                .get("content").get(0).get("id").asText();

        mockMvc.perform(patch("/api/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + outsider.token()))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + holder.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isRead").value(true));

        mockMvc.perform(patch("/api/notifications/read-all")
                        .header("Authorization", "Bearer " + holder.token()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", "Bearer " + holder.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(0));
    }
}
