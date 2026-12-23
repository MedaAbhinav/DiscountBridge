package com.discountbridge.service;

import com.discountbridge.dto.request.CreateDiscountRequestDto;
import com.discountbridge.dto.response.CommissionBreakdownDto;
import com.discountbridge.dto.response.DiscountRequestResponse;
import com.discountbridge.entity.*;
import com.discountbridge.exception.ConflictException;
import com.discountbridge.exception.ResourceNotFoundException;
import com.discountbridge.exception.UnauthorizedException;
import com.discountbridge.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class MatchingService {

    private static final Duration REQUEST_TTL = Duration.ofMinutes(30);

    private final DiscountRequestRepository requestRepository;
    private final RequestRecipientRepository recipientRepository;
    private final RequestAllocationRepository allocationRepository;
    private final CardRepository cardRepository;
    private final BankRepository bankRepository;
    private final UserRepository userRepository;
    private final CommissionService commissionService;
    private final NotificationService notificationService;

    @Transactional
    public DiscountRequestResponse createRequest(String customerId, CreateDiscountRequestDto dto) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        Bank bank = bankRepository.findById(dto.getBankId())
                .filter(Bank::isActive)
                .orElseGet(() -> bankRepository.findByCodeIgnoreCase(dto.getBankId())
                        .filter(Bank::isActive)
                        .orElseThrow(() -> new IllegalArgumentException("Invalid or inactive bank selected.")));

        CommissionBreakdownDto breakdown = commissionService.calculate(dto.getOriginalPrice(), dto.getBankDiscount());
        String platform = dto.getPlatform().trim().toUpperCase(Locale.ROOT);
        String cardType = StringUtils.hasText(dto.getCardType())
                ? dto.getCardType().trim().toUpperCase(Locale.ROOT)
                : null;
        String cardVariant = StringUtils.hasText(dto.getCardVariant()) ? dto.getCardVariant().trim() : null;

        List<Card> eligibleCards = findEligibleCards(
                customerId,
                bank.getId(),
                platform,
                cardType,
                cardVariant,
                breakdown.getDiscountedPrice()
        );

        String initialStatus = eligibleCards.isEmpty() ? "MATCHING" : "REQUEST_SENT";

        DiscountRequest saved = requestRepository.save(DiscountRequest.builder()
                .customer(customer)
                .platform(platform)
                .productName(dto.getProductName().trim())
                .productUrl(trimOrNull(dto.getProductUrl()))
                .productImageUrl(trimOrNull(dto.getProductImageUrl()))
                .bank(bank)
                .cardType(cardType)
                .cardVariant(cardVariant)
                .originalPrice(breakdown.getOriginalPrice())
                .bankDiscount(breakdown.getBankDiscount())
                .discountedPrice(breakdown.getDiscountedPrice())
                .cardholderCommission(breakdown.getCardholderCommission())
                .platformCommission(breakdown.getPlatformCommission())
                .totalPayable(breakdown.getTotalPayable())
                .customerNetSavings(breakdown.getCustomerNetSavings())
                .status(initialStatus)
                .notes(trimOrNull(dto.getNotes()))
                .expiresAt(Instant.now().plus(REQUEST_TTL))
                .build());

        // Deduplicate by cardholder (one invitation per cardholder, best matching card)
        Map<String, Card> cardByHolder = new LinkedHashMap<>();
        for (Card card : eligibleCards) {
            cardByHolder.putIfAbsent(card.getUser().getId(), card);
        }

        for (Card card : cardByHolder.values()) {
            recipientRepository.save(RequestRecipient.builder()
                    .request(saved)
                    .cardholder(card.getUser())
                    .card(card)
                    .build());

            notificationService.createAndDispatch(
                    card.getUser(),
                    "REQUEST_MATCHED",
                    "New Matching Discount Request",
                    String.format("Earn ₹%s helping with a %s %s offer on %s (%s).",
                            saved.getCardholderCommission().toPlainString(),
                            bank.getName(),
                            card.getVariant(),
                            platform,
                            saved.getProductName()),
                    saved.getId(),
                    "REQUEST"
            );
        }

        log.info("Request {} created by {} — matched {} cardholders", saved.getId(), customerId, cardByHolder.size());
        return toResponse(saved, customerId, cardByHolder.size(), null, null, null);
    }

    /**
     * Atomic request acceptance using a pessimistic write lock on the request row.
     * Guarantees only one cardholder can ever win allocation, even under simultaneous requests.
     */
    @Transactional
    public DiscountRequestResponse acceptRequest(String cardholderId, String requestId) {
        DiscountRequest request = requestRepository.findByIdForUpdate(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Discount request not found."));

        RequestRecipient recipient = recipientRepository.findByRequestIdAndCardholderId(requestId, cardholderId)
                .orElseThrow(() -> new UnauthorizedException("You are not an eligible recipient for this request."));

        if ("DECLINED".equals(recipient.getResponse())) {
            throw new ConflictException("You have already declined this request.");
        }

        if (request.getExpiresAt() != null && request.getExpiresAt().isBefore(Instant.now())) {
            if ("REQUEST_SENT".equals(request.getStatus()) || "MATCHING".equals(request.getStatus())) {
                request.setStatus("EXPIRED");
                requestRepository.save(request);
            }
            throw new ConflictException("This request has expired.");
        }

        if (!"REQUEST_SENT".equals(request.getStatus()) || allocationRepository.existsByRequestId(requestId)) {
            throw new ConflictException("This request has already been accepted or is no longer open.");
        }

        Instant now = Instant.now();
        RequestAllocation allocation = allocationRepository.save(RequestAllocation.builder()
                .request(request)
                .cardholder(recipient.getCardholder())
                .card(recipient.getCard())
                .allocatedAt(now)
                .build());

        request.setStatus("ACCEPTED");
        requestRepository.save(request);

        recipient.setResponse("ACCEPTED");
        recipient.setRespondedAt(now);
        recipientRepository.save(recipient);

        List<RequestRecipient> allRecipients = recipientRepository.findByRequestId(requestId);
        for (RequestRecipient other : allRecipients) {
            if (!other.getCardholder().getId().equals(cardholderId) && other.getResponse() == null) {
                other.setResponse("TIMEOUT");
                other.setRespondedAt(now);
                recipientRepository.save(other);

                notificationService.createAndDispatch(
                        other.getCardholder(),
                        "REQUEST_TAKEN",
                        "Request Already Accepted",
                        "Another cardholder accepted the request for " + request.getProductName() + ".",
                        request.getId(),
                        "REQUEST"
                );
            }
        }

        notificationService.createAndDispatch(
                request.getCustomer(),
                "REQUEST_ACCEPTED",
                "Cardholder Accepted Your Request!",
                String.format("A %s cardholder accepted your request for %s. Total payable: ₹%s.",
                        request.getBank() != null ? request.getBank().getName() : "bank",
                        request.getProductName(),
                        request.getTotalPayable().toPlainString()),
                request.getId(),
                "REQUEST"
        );

        log.info("Request {} atomically allocated to cardholder {}", requestId, cardholderId);
        return toResponse(
                request,
                cardholderId,
                allRecipients.size(),
                recipient.getResponse(),
                recipient.getCard() != null ? recipient.getCard().getVariant() : null,
                allocation
        );
    }

    @Transactional
    public DiscountRequestResponse declineRequest(String cardholderId, String requestId) {
        DiscountRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Discount request not found."));

        RequestRecipient recipient = recipientRepository.findByRequestIdAndCardholderId(requestId, cardholderId)
                .orElseThrow(() -> new UnauthorizedException("You are not a recipient of this request."));

        if ("ACCEPTED".equals(recipient.getResponse())) {
            throw new ConflictException("You have already accepted this request.");
        }

        recipient.setResponse("DECLINED");
        recipient.setRespondedAt(Instant.now());
        recipientRepository.save(recipient);

        int count = recipientRepository.findByRequestId(requestId).size();
        RequestAllocation allocation = allocationRepository.findByRequestId(requestId).orElse(null);
        return toResponse(
                request,
                cardholderId,
                count,
                recipient.getResponse(),
                recipient.getCard() != null ? recipient.getCard().getVariant() : null,
                allocation
        );
    }

    @Transactional
    public DiscountRequestResponse cancelRequest(String customerId, String requestId) {
        DiscountRequest request = requestRepository.findByIdForUpdate(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Discount request not found."));

        if (!request.getCustomer().getId().equals(customerId)) {
            throw new UnauthorizedException("Only the customer who created this request can cancel it.");
        }

        if (Set.of("COMPLETED", "CANCELLED", "EXPIRED").contains(request.getStatus())) {
            throw new ConflictException("This request can no longer be cancelled.");
        }

        request.setStatus("CANCELLED");
        requestRepository.save(request);

        List<RequestRecipient> recipients = recipientRepository.findByRequestId(requestId);
        Instant now = Instant.now();
        for (RequestRecipient recipient : recipients) {
            if (recipient.getResponse() == null || "ACCEPTED".equals(recipient.getResponse())) {
                recipient.setResponse("CANCELLED");
                recipient.setRespondedAt(now);
                recipientRepository.save(recipient);

                notificationService.createAndDispatch(
                        recipient.getCardholder(),
                        "REQUEST_CANCELLED",
                        "Request Cancelled",
                        "The customer cancelled the request for " + request.getProductName() + ".",
                        request.getId(),
                        "REQUEST"
                );
            }
        }

        return toResponse(request, customerId, recipients.size(), null, null, null);
    }

    @Transactional(readOnly = true)
    public Page<DiscountRequestResponse> getMyRequests(String customerId, Pageable pageable) {
        return requestRepository.findByCustomerIdOrderByCreatedAtDesc(customerId, pageable)
                .map(req -> {
                    int count = recipientRepository.findByRequestId(req.getId()).size();
                    RequestAllocation allocation = allocationRepository.findByRequestId(req.getId()).orElse(null);
                    return toResponse(req, customerId, count, null, null, allocation);
                });
    }

    @Transactional(readOnly = true)
    public Page<DiscountRequestResponse> getIncomingRequests(String cardholderId, Pageable pageable) {
        return recipientRepository.findByCardholderIdOrderByNotifiedAtDesc(cardholderId, pageable)
                .map(rr -> {
                    DiscountRequest req = rr.getRequest();
                    int count = recipientRepository.findByRequestId(req.getId()).size();
                    RequestAllocation allocation = allocationRepository.findByRequestId(req.getId()).orElse(null);
                    return toResponse(
                            req,
                            cardholderId,
                            count,
                            rr.getResponse(),
                            rr.getCard() != null ? rr.getCard().getVariant() : null,
                            allocation
                    );
                });
    }

    @Transactional(readOnly = true)
    public DiscountRequestResponse getRequestById(String userId, String requestId) {
        DiscountRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Discount request not found."));

        boolean isCustomer = request.getCustomer().getId().equals(userId);
        Optional<RequestRecipient> recipientOpt = recipientRepository.findByRequestIdAndCardholderId(requestId, userId);

        if (!isCustomer && recipientOpt.isEmpty()) {
            throw new UnauthorizedException("You do not have permission to view this request.");
        }

        int count = recipientRepository.findByRequestId(requestId).size();
        RequestAllocation allocation = allocationRepository.findByRequestId(requestId).orElse(null);
        RequestRecipient rr = recipientOpt.orElse(null);

        return toResponse(
                request,
                userId,
                count,
                rr != null ? rr.getResponse() : null,
                rr != null && rr.getCard() != null ? rr.getCard().getVariant() : null,
                allocation
        );
    }

    @Scheduled(fixedDelay = 60_000)
    @Transactional
    public int expireStaleRequests() {
        List<DiscountRequest> expired = requestRepository.findExpiredOpenRequests(Instant.now());
        for (DiscountRequest req : expired) {
            req.setStatus("EXPIRED");
            requestRepository.save(req);
        }
        if (!expired.isEmpty()) {
            log.info("Expired {} stale discount requests", expired.size());
        }
        return expired.size();
    }

    // ---- Matching helpers ----

    List<Card> findEligibleCards(
            String customerId,
            String bankId,
            String platform,
            String cardType,
            String cardVariant,
            BigDecimal requiredAmount
    ) {
        List<Card> bankCards = cardRepository.findAll((root, query, cb) -> cb.and(
                cb.equal(root.get("bank").get("id"), bankId),
                cb.isTrue(root.get("available")),
                cb.notEqual(root.get("user").get("id"), customerId)
        ));

        return bankCards.stream()
                .filter(c -> c.getUser().isActive())
                .filter(c -> cardType == null || c.getCategory().equalsIgnoreCase(cardType))
                .filter(c -> cardVariant == null || c.getVariant().toLowerCase(Locale.ROOT)
                        .contains(cardVariant.toLowerCase(Locale.ROOT)))
                .filter(c -> c.getSupportedPlatforms() != null && c.getSupportedPlatforms().stream()
                        .anyMatch(p -> p != null && p.equalsIgnoreCase(platform)))
                .filter(c -> c.getSimulatedLimit() == null || c.getSimulatedLimit().compareTo(requiredAmount) >= 0)
                .sorted(Comparator.comparing(Card::isVerified).reversed()
                        .thenComparing(Card::getSimulatedLimit, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    private DiscountRequestResponse toResponse(
            DiscountRequest req,
            String viewerId,
            int matchedCount,
            String recipientResponse,
            String matchedCardVariant,
            RequestAllocation allocation
    ) {
        boolean viewerIsCustomer = req.getCustomer().getId().equals(viewerId);
        boolean viewerIsAllocated = allocation != null && allocation.getCardholder().getId().equals(viewerId);
        String displayCustomerName = viewerIsCustomer
                ? req.getCustomer().getFullName()
                : firstNameOnly(req.getCustomer().getFullName());

        return DiscountRequestResponse.builder()
                .id(req.getId())
                .customerId(viewerIsCustomer ? req.getCustomer().getId() : null)
                .customerName(displayCustomerName)
                .platform(req.getPlatform())
                .productName(req.getProductName())
                .productUrl(req.getProductUrl())
                .productImageUrl(req.getProductImageUrl())
                .bankId(req.getBank() != null ? req.getBank().getId() : null)
                .bankName(req.getBank() != null ? req.getBank().getName() : null)
                .bankCode(req.getBank() != null ? req.getBank().getCode() : null)
                .cardType(req.getCardType())
                .cardVariant(req.getCardVariant())
                .originalPrice(req.getOriginalPrice())
                .bankDiscount(req.getBankDiscount())
                .discountedPrice(req.getDiscountedPrice())
                .cardholderCommission(req.getCardholderCommission())
                .platformCommission(req.getPlatformCommission())
                .totalPayable(req.getTotalPayable())
                .customerNetSavings(req.getCustomerNetSavings())
                .status(req.getStatus())
                .notes(req.getNotes())
                .matchedCardholders(matchedCount)
                .recipientResponse(recipientResponse)
                .matchedCardVariant(matchedCardVariant)
                .allocatedAt(allocation != null ? allocation.getAllocatedAt().toString() : null)
                .expiresAt(req.getExpiresAt() != null ? req.getExpiresAt().toString() : null)
                .createdAt(req.getCreatedAt().toString())
                .updatedAt(req.getUpdatedAt().toString())
                .viewerIsCustomer(viewerIsCustomer)
                .viewerIsAllocatedCardholder(viewerIsAllocated)
                .build();
    }

    private String firstNameOnly(String fullName) {
        if (!StringUtils.hasText(fullName)) return "Customer";
        return fullName.trim().split("\\s+")[0];
    }

    private String trimOrNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
