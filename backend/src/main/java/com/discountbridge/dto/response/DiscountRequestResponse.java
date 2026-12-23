package com.discountbridge.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DiscountRequestResponse {
    private String id;
    private String customerId;
    private String customerName;
    private String platform;
    private String productName;
    private String productUrl;
    private String productImageUrl;
    private String bankId;
    private String bankName;
    private String bankCode;
    private String cardType;
    private String cardVariant;
    private BigDecimal originalPrice;
    private BigDecimal bankDiscount;
    private BigDecimal discountedPrice;
    private BigDecimal cardholderCommission;
    private BigDecimal platformCommission;
    private BigDecimal totalPayable;
    private BigDecimal customerNetSavings;
    private String status;
    private String notes;
    private int matchedCardholders;
    private String recipientResponse; // populated for cardholder incoming view
    private String matchedCardVariant; // cardholder's own card variant matched
    private String allocatedAt;
    private String expiresAt;
    private String createdAt;
    private String updatedAt;
    private boolean viewerIsCustomer;
    private boolean viewerIsAllocatedCardholder;
}
