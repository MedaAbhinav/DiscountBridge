package com.discountbridge.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreateDiscountRequestDto {

    @NotBlank(message = "Platform is required")
    @Size(max = 50)
    private String platform;

    @NotBlank(message = "Product name is required")
    @Size(min = 2, max = 255, message = "Product name must be between 2 and 255 characters")
    private String productName;

    @Size(max = 1000)
    private String productUrl;

    @Size(max = 1000)
    private String productImageUrl;

    @NotBlank(message = "Bank is required")
    private String bankId;

    @Pattern(regexp = "^$|^(?i)(CREDIT|DEBIT)$", message = "Card type must be CREDIT or DEBIT")
    private String cardType;

    @Size(max = 100)
    private String cardVariant;

    @NotNull(message = "Original price is required")
    @DecimalMin(value = "1.00", message = "Original price must be at least ₹1")
    @DecimalMax(value = "1000000.00", message = "Original price exceeds maximum allowed")
    private BigDecimal originalPrice;

    @NotNull(message = "Bank discount is required")
    @DecimalMin(value = "1.00", message = "Bank discount must be at least ₹1")
    private BigDecimal bankDiscount;

    @Size(max = 1000, message = "Notes must be under 1000 characters")
    private String notes;
}
