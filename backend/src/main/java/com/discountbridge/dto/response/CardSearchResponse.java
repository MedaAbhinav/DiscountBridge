package com.discountbridge.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Public discovery DTO returned by GET /api/cards/search.
 * Intentionally excludes all cardholder PII (no userId, name, email, phone, or masked card number).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CardSearchResponse {
    private String id;
    private String bankId;
    private String bankName;
    private String bankCode;
    private String category;
    private String variant;
    private List<String> supportedPlatforms;
    private String offerInfo;
    private BigDecimal simulatedLimit;
    @JsonProperty("isAvailable")
    private boolean available;
    @JsonProperty("isVerified")
    private boolean verified;
    @JsonProperty("isDemo")
    private boolean demo;
    private long cardholderCount;
}
