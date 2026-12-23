package com.discountbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(
        name = "request_recipients",
        uniqueConstraints = @UniqueConstraint(columnNames = {"request_id", "cardholder_id"})
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RequestRecipient {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "request_id", nullable = false)
    private DiscountRequest request;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cardholder_id", nullable = false)
    private User cardholder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id")
    private Card card;

    @Column(name = "notified_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant notifiedAt = Instant.now();

    @Column(length = 20)
    private String response;

    @Column(name = "responded_at")
    private Instant respondedAt;
}
