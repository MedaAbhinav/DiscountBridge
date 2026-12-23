package com.discountbridge.service;

import com.discountbridge.dto.request.CardRequest;
import com.discountbridge.dto.response.BankDto;
import com.discountbridge.dto.response.CardResponse;
import com.discountbridge.dto.response.CardSearchResponse;
import com.discountbridge.entity.Bank;
import com.discountbridge.entity.Card;
import com.discountbridge.entity.User;
import com.discountbridge.exception.ResourceNotFoundException;
import com.discountbridge.exception.UnauthorizedException;
import com.discountbridge.repository.BankRepository;
import com.discountbridge.repository.CardRepository;
import com.discountbridge.repository.UserRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CardService {

    private static final Set<String> ALLOWED_CATEGORIES = Set.of("CREDIT", "DEBIT");

    private final CardRepository cardRepository;
    private final BankRepository bankRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<BankDto> getActiveBanks() {
        return bankRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(b -> BankDto.builder()
                        .id(b.getId())
                        .name(b.getName())
                        .code(b.getCode())
                        .logoUrl(b.getLogoUrl())
                        .isActive(b.isActive())
                        .build())
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<CardResponse> getMyCards(String userId, Pageable pageable) {
        return cardRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toCardResponse);
    }

    @Transactional
    public CardResponse createCard(String userId, CardRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Bank bank = bankRepository.findById(request.getBankId())
                .filter(Bank::isActive)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or inactive bank selected."));

        String category = normalizeCategory(request.getCategory());
        List<String> platforms = normalizePlatforms(request.getSupportedPlatforms());

        Card card = Card.builder()
                .user(user)
                .bank(bank)
                .category(category)
                .variant(request.getVariant().trim())
                .maskedIdentifier(request.getMaskedIdentifier().trim())
                .supportedPlatforms(platforms)
                .offerInfo(trimOrNull(request.getOfferInfo()))
                .simulatedLimit(request.getSimulatedLimit())
                .available(request.getIsAvailable() == null || request.getIsAvailable())
                .verified(false)
                .demo(false)
                .build();

        Card saved = cardRepository.save(card);
        log.info("Card added by user {}: {} {}", userId, bank.getCode(), saved.getVariant());
        return toCardResponse(saved);
    }

    @Transactional
    public CardResponse updateCard(String userId, String cardId, CardRequest request) {
        Card card = findOwnedCard(userId, cardId);
        Bank bank = bankRepository.findById(request.getBankId())
                .filter(Bank::isActive)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or inactive bank selected."));

        card.setBank(bank);
        card.setCategory(normalizeCategory(request.getCategory()));
        card.setVariant(request.getVariant().trim());
        card.setMaskedIdentifier(request.getMaskedIdentifier().trim());
        card.setSupportedPlatforms(normalizePlatforms(request.getSupportedPlatforms()));
        card.setOfferInfo(trimOrNull(request.getOfferInfo()));
        card.setSimulatedLimit(request.getSimulatedLimit());
        if (request.getIsAvailable() != null) {
            card.setAvailable(request.getIsAvailable());
        }

        Card updated = cardRepository.save(card);
        return toCardResponse(updated);
    }

    @Transactional
    public void deleteCard(String userId, String cardId) {
        Card card = findOwnedCard(userId, cardId);
        cardRepository.delete(card);
        log.info("Card deleted by user {}: {}", userId, cardId);
    }

    @Transactional
    public CardResponse toggleAvailability(String userId, String cardId, Boolean available) {
        Card card = findOwnedCard(userId, cardId);
        boolean nextState = available != null ? available : !card.isAvailable();
        card.setAvailable(nextState);
        Card updated = cardRepository.save(card);
        return toCardResponse(updated);
    }

    @Transactional(readOnly = true)
    public Page<CardSearchResponse> searchCards(
            String bank,
            String variant,
            String platform,
            String category,
            Boolean available,
            BigDecimal minLimit,
            BigDecimal maxLimit,
            Pageable pageable
    ) {
        Specification<Card> spec = buildSearchSpecification(bank, variant, category, available, minLimit, maxLimit);
        Sort sort = pageable.getSort().isSorted()
                ? pageable.getSort()
                : Sort.by(Sort.Order.desc("available"), Sort.Order.desc("createdAt"));

        Page<Card> cardPage;
        if (StringUtils.hasText(platform)) {
            // Filter platform in memory so the query stays identical across PostgreSQL TEXT[] and H2 ARRAY
            String normalizedPlatform = platform.trim().toUpperCase(Locale.ROOT);
            List<Card> matching = cardRepository.findAll(spec, sort).stream()
                    .filter(c -> c.getSupportedPlatforms() != null && c.getSupportedPlatforms().stream()
                            .anyMatch(p -> p != null && p.trim().equalsIgnoreCase(normalizedPlatform)))
                    .toList();

            int start = (int) Math.min(pageable.getOffset(), matching.size());
            int end = Math.min(start + pageable.getPageSize(), matching.size());
            List<Card> slice = matching.subList(start, end);
            cardPage = new PageImpl<>(slice, PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sort), matching.size());
        } else {
            Pageable sortedPageable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sort);
            cardPage = cardRepository.findAll(spec, sortedPageable);
        }

        Map<String, Long> cardholderCounts = computeCardholderCounts(cardPage.getContent());

        return cardPage.map(c -> CardSearchResponse.builder()
                .id(c.getId())
                .bankId(c.getBank().getId())
                .bankName(c.getBank().getName())
                .bankCode(c.getBank().getCode())
                .category(c.getCategory())
                .variant(c.getVariant())
                .supportedPlatforms(c.getSupportedPlatforms() != null ? new ArrayList<>(c.getSupportedPlatforms()) : List.of())
                .offerInfo(c.getOfferInfo())
                .simulatedLimit(c.getSimulatedLimit())
                .available(c.isAvailable())
                .verified(c.isVerified())
                .demo(c.isDemo())
                .cardholderCount(cardholderCounts.getOrDefault(countKey(c.getBank().getId(), c.getVariant()), c.isAvailable() ? 1L : 0L))
                .build());
    }

    // ---- Helpers ----

    private Card findOwnedCard(String userId, String cardId) {
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new ResourceNotFoundException("Card not found."));
        if (!card.getUser().getId().equals(userId)) {
            throw new UnauthorizedException("You do not have permission to modify this card.");
        }
        return card;
    }

    private Specification<Card> buildSearchSpecification(
            String bank,
            String variant,
            String category,
            Boolean available,
            BigDecimal minLimit,
            BigDecimal maxLimit
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Card, Bank> bankJoin = root.join("bank");

            predicates.add(cb.isTrue(bankJoin.get("active")));

            if (StringUtils.hasText(bank)) {
                String term = bank.trim().toLowerCase(Locale.ROOT);
                predicates.add(cb.or(
                        cb.equal(cb.lower(bankJoin.get("id")), term),
                        cb.equal(cb.lower(bankJoin.get("code")), term),
                        cb.like(cb.lower(bankJoin.get("name")), "%" + term + "%")
                ));
            }

            if (StringUtils.hasText(variant)) {
                String term = variant.trim().toLowerCase(Locale.ROOT);
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("variant")), "%" + term + "%"),
                        cb.like(cb.lower(root.get("offerInfo")), "%" + term + "%"),
                        cb.like(cb.lower(bankJoin.get("name")), "%" + term + "%")
                ));
            }

            if (StringUtils.hasText(category)) {
                predicates.add(cb.equal(cb.upper(root.get("category")), category.trim().toUpperCase(Locale.ROOT)));
            }

            if (available != null) {
                predicates.add(cb.equal(root.get("available"), available));
            }

            if (minLimit != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("simulatedLimit"), minLimit));
            }

            if (maxLimit != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("simulatedLimit"), maxLimit));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Map<String, Long> computeCardholderCounts(List<Card> cards) {
        if (cards.isEmpty()) {
            return Collections.emptyMap();
        }
        List<String> bankIds = cards.stream()
                .map(c -> c.getBank().getId())
                .distinct()
                .toList();

        Map<String, Long> counts = new HashMap<>();
        for (Object[] row : cardRepository.countAvailableCardholdersByBankAndVariant(bankIds)) {
            String bankId = (String) row[0];
            String variantLower = (String) row[1];
            Long count = ((Number) row[2]).longValue();
            counts.put(countKey(bankId, variantLower), count);
        }
        return counts;
    }

    private String countKey(String bankId, String variant) {
        return bankId + "::" + (variant == null ? "" : variant.toLowerCase(Locale.ROOT));
    }

    private String normalizeCategory(String category) {
        String upper = category.trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_CATEGORIES.contains(upper)) {
            throw new IllegalArgumentException("Category must be CREDIT or DEBIT.");
        }
        return upper;
    }

    private List<String> normalizePlatforms(List<String> platforms) {
        List<String> cleaned = platforms.stream()
                .filter(StringUtils::hasText)
                .map(p -> p.trim().toUpperCase(Locale.ROOT))
                .distinct()
                .collect(Collectors.toCollection(ArrayList::new));
        if (cleaned.isEmpty()) {
            throw new IllegalArgumentException("At least one supported platform is required.");
        }
        return cleaned;
    }

    private String trimOrNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private CardResponse toCardResponse(Card card) {
        return CardResponse.builder()
                .id(card.getId())
                .userId(card.getUser().getId())
                .bankId(card.getBank().getId())
                .bankName(card.getBank().getName())
                .bankCode(card.getBank().getCode())
                .category(card.getCategory())
                .variant(card.getVariant())
                .maskedIdentifier(card.getMaskedIdentifier())
                .supportedPlatforms(card.getSupportedPlatforms() != null ? new ArrayList<>(card.getSupportedPlatforms()) : List.of())
                .offerInfo(card.getOfferInfo())
                .simulatedLimit(card.getSimulatedLimit())
                .available(card.isAvailable())
                .verified(card.isVerified())
                .demo(card.isDemo())
                .createdAt(card.getCreatedAt().toString())
                .updatedAt(card.getUpdatedAt().toString())
                .build();
    }
}
