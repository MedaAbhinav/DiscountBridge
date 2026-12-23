package com.discountbridge.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class CardRequest {

    @NotBlank(message = "Bank is required")
    private String bankId;

    @NotBlank(message = "Card category is required")
    @Pattern(regexp = "^(?i)(CREDIT|DEBIT)$", message = "Category must be CREDIT or DEBIT")
    private String category;

    @NotBlank(message = "Card variant is required")
    @Size(min = 2, max = 100, message = "Variant must be between 2 and 100 characters")
    private String variant;

    /**
     * Strictly masked identifier only (e.g. XXXX-XXXX-XXXX-1234).
     * Never accepts real 16-digit card numbers.
     */
    @NotBlank(message = "Masked identifier is required")
    @Pattern(
            regexp = "^XXXX-XXXX-XXXX-[0-9]{4}$",
            message = "Masked identifier must use format XXXX-XXXX-XXXX-1234 (never enter a real card number)"
    )
    private String maskedIdentifier;

    @NotEmpty(message = "Select at least one supported platform")
    private List<@NotBlank(message = "Platform name cannot be blank") @Size(max = 30) String> supportedPlatforms;

    @Size(max = 500, message = "Offer info must be under 500 characters")
    private String offerInfo;

    @DecimalMin(value = "0.0", inclusive = true, message = "Simulated limit cannot be negative")
    @DecimalMax(value = "10000000.0", message = "Simulated limit is too high")
    private BigDecimal simulatedLimit;

    private Boolean isAvailable;
}
