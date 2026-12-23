package com.discountbridge.repository;

import com.discountbridge.entity.Card;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CardRepository extends JpaRepository<Card, String>, JpaSpecificationExecutor<Card> {

    Page<Card> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);

    long countByUserId(String userId);

    @Query("""
            SELECT c.bank.id, LOWER(c.variant), COUNT(DISTINCT c.user.id)
            FROM Card c
            WHERE c.available = true AND c.bank.id IN :bankIds
            GROUP BY c.bank.id, LOWER(c.variant)
            """)
    List<Object[]> countAvailableCardholdersByBankAndVariant(@Param("bankIds") List<String> bankIds);
}
