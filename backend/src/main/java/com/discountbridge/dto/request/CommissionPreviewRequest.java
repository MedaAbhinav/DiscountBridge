package com.discountbridge.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CommissionPreviewRequest {

    @NotNull(message = "Original price is required")
    @DecimalMin(value = "1.00", message = "Original price must be at least ₹1")
    private BigDecimal originalPrice;

    @NotNull(message = "Bank discount is required")
    @DecimalMin(value = "1.00", message = "Bank discount must be at least ₹1")
    private BigDecimal bankDiscount;
}
