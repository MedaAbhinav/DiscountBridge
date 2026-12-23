package com.discountbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "discount_requests")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DiscountRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private User customer;

    @Column(nullable = false, length = 50)
    private String platform;

    @Column(name = "product_name", nullable = false, length = 255)
    private String productName;

    @Column(name = "product_url")
    private String productUrl;

    @Column(name = "product_image_url")
    private String productImageUrl;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bank_id")
    private Bank bank;

    @Column(name = "card_type", length = 100)
    private String cardType;

    @Column(name = "card_variant", length = 100)
    private String cardVariant;

    @Column(name = "original_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal originalPrice;

    @Column(name = "bank_discount", nullable = false, precision = 12, scale = 2)
    private BigDecimal bankDiscount;

    @Column(name = "discounted_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal discountedPrice;

    @Column(name = "cardholder_commission", nullable = false, precision = 12, scale = 2)
    private BigDecimal cardholderCommission;

    @Column(name = "platform_commission", nullable = false, precision = 12, scale = 2)
    private BigDecimal platformCommission;

    @Column(name = "total_payable", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalPayable;

    @Column(name = "customer_net_savings", nullable = false, precision = 12, scale = 2)
    private BigDecimal customerNetSavings;

    @Column(name = "commission_config_id", length = 36)
    private String commissionConfigId;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "REQUEST_CREATED";

    private String notes;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
