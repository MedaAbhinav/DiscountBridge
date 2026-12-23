package com.discountbridge.repository;

import com.discountbridge.entity.RequestAllocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RequestAllocationRepository extends JpaRepository<RequestAllocation, String> {
    Optional<RequestAllocation> findByRequestId(String requestId);
    boolean existsByRequestId(String requestId);
}
