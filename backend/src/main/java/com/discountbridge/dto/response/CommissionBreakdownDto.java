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
public class CommissionBreakdownDto {
    private BigDecimal originalPrice;
    private BigDecimal bankDiscount;
    private BigDecimal discountedPrice;
    private BigDecimal cardholderCommission;
    private BigDecimal platformCommission;
    private BigDecimal totalPayable;
    private BigDecimal customerNetSavings;
    private BigDecimal customerSavingsPct;
    private BigDecimal cardholderCommissionPct;
    private BigDecimal platformCommissionPct;
}
