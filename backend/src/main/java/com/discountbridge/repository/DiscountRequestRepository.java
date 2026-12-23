package com.discountbridge.repository;

import com.discountbridge.entity.DiscountRequest;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface DiscountRequestRepository extends JpaRepository<DiscountRequest, String> {

    Page<DiscountRequest> findByCustomerIdOrderByCreatedAtDesc(String customerId, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM DiscountRequest r WHERE r.id = :id")
    Optional<DiscountRequest> findByIdForUpdate(@Param("id") String id);

    @Query("SELECT r FROM DiscountRequest r WHERE r.status IN ('REQUEST_SENT', 'MATCHING') AND r.expiresAt < :now")
    List<DiscountRequest> findExpiredOpenRequests(@Param("now") Instant now);
}
