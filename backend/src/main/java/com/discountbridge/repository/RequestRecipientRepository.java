package com.discountbridge.repository;

import com.discountbridge.entity.RequestRecipient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RequestRecipientRepository extends JpaRepository<RequestRecipient, String> {

    Optional<RequestRecipient> findByRequestIdAndCardholderId(String requestId, String cardholderId);

    @Query(
            value = "SELECT rr FROM RequestRecipient rr JOIN FETCH rr.request req LEFT JOIN FETCH req.bank LEFT JOIN FETCH rr.card WHERE rr.cardholder.id = :cardholderId ORDER BY rr.notifiedAt DESC",
            countQuery = "SELECT COUNT(rr) FROM RequestRecipient rr WHERE rr.cardholder.id = :cardholderId"
    )
    Page<RequestRecipient> findByCardholderIdOrderByNotifiedAtDesc(@Param("cardholderId") String cardholderId, Pageable pageable);

    List<RequestRecipient> findByRequestId(String requestId);
}
