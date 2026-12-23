package com.discountbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "request_allocations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RequestAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "request_id", nullable = false, unique = true)
    private DiscountRequest request;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cardholder_id", nullable = false)
    private User cardholder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id")
    private Card card;

    @Column(name = "allocated_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant allocatedAt = Instant.now();

    @Version
    @Column(nullable = false)
    @Builder.Default
    private Integer version = 0;
}
