package com.discountbridge.repository;

import com.discountbridge.entity.Bank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BankRepository extends JpaRepository<Bank, String> {
    List<Bank> findByActiveTrueOrderByNameAsc();
    Optional<Bank> findByCodeIgnoreCase(String code);
}
