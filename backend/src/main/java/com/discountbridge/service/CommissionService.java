package com.discountbridge.service;

import com.discountbridge.dto.response.CommissionBreakdownDto;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Calculates the DiscountBridge 3-party split using BigDecimal.
 * Default split: 70% customer savings / 20% cardholder / 10% platform.
 * Phase 4 will load active percentages dynamically from commission_settings.
 */
@Service
public class CommissionService {

    public static final BigDecimal DEFAULT_CUSTOMER_PCT = new BigDecimal("70.00");
    public static final BigDecimal DEFAULT_CARDHOLDER_PCT = new BigDecimal("20.00");
    public static final BigDecimal DEFAULT_PLATFORM_PCT = new BigDecimal("10.00");
    private static final BigDecimal HUNDRED = new BigDecimal("100");

    public CommissionBreakdownDto calculate(BigDecimal originalPrice, BigDecimal bankDiscount) {
        if (originalPrice == null || originalPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Original price must be greater than zero.");
        }
        if (bankDiscount == null || bankDiscount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Bank discount must be greater than zero.");
        }
        if (bankDiscount.compareTo(originalPrice) >= 0) {
            throw new IllegalArgumentException("Bank discount must be less than the original price.");
        }

        BigDecimal orig = originalPrice.setScale(2, RoundingMode.HALF_UP);
        BigDecimal disc = bankDiscount.setScale(2, RoundingMode.HALF_UP);

        BigDecimal discountedPrice = orig.subtract(disc).setScale(2, RoundingMode.HALF_UP);
        BigDecimal cardholderCommission = disc.multiply(DEFAULT_CARDHOLDER_PCT)
                .divide(HUNDRED, 2, RoundingMode.HALF_UP);
        BigDecimal platformCommission = disc.multiply(DEFAULT_PLATFORM_PCT)
                .divide(HUNDRED, 2, RoundingMode.HALF_UP);

        // Derive customer savings as the remainder so components always sum exactly to bankDiscount
        BigDecimal customerNetSavings = disc.subtract(cardholderCommission)
                .subtract(platformCommission)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal totalPayable = discountedPrice.add(cardholderCommission)
                .add(platformCommission)
                .setScale(2, RoundingMode.HALF_UP);

        return CommissionBreakdownDto.builder()
                .originalPrice(orig)
                .bankDiscount(disc)
                .discountedPrice(discountedPrice)
                .cardholderCommission(cardholderCommission)
                .platformCommission(platformCommission)
                .totalPayable(totalPayable)
                .customerNetSavings(customerNetSavings)
                .customerSavingsPct(DEFAULT_CUSTOMER_PCT)
                .cardholderCommissionPct(DEFAULT_CARDHOLDER_PCT)
                .platformCommissionPct(DEFAULT_PLATFORM_PCT)
                .build();
    }
}
