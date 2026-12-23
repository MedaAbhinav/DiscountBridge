package com.discountbridge.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CardResponse {
    private String id;
    private String userId;
    private String bankId;
    private String bankName;
    private String bankCode;
    private String category;
    private String variant;
    private String maskedIdentifier;
    private List<String> supportedPlatforms;
    private String offerInfo;
    private BigDecimal simulatedLimit;
    @JsonProperty("isAvailable")
    private boolean available;
    @JsonProperty("isVerified")
    private boolean verified;
    @JsonProperty("isDemo")
    private boolean demo;
    private String createdAt;
    private String updatedAt;
}
