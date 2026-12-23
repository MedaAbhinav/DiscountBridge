package com.discountbridge.controller;

import com.discountbridge.dto.request.CardRequest;
import com.discountbridge.dto.response.CardResponse;
import com.discountbridge.dto.response.CardSearchResponse;
import com.discountbridge.entity.User;
import com.discountbridge.service.CardService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/cards")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @GetMapping("/my")
    public ResponseEntity<Page<CardResponse>> getMyCards(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50));
        return ResponseEntity.ok(cardService.getMyCards(user.getId(), pageable));
    }

    @PostMapping
    public ResponseEntity<CardResponse> createCard(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CardRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cardService.createCard(user.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CardResponse> updateCard(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @Valid @RequestBody CardRequest request
    ) {
        return ResponseEntity.ok(cardService.updateCard(user.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCard(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        cardService.deleteCard(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<CardResponse> toggleAvailability(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody(required = false) Map<String, Boolean> body
    ) {
        Boolean available = body != null ? body.getOrDefault("isAvailable", body.get("available")) : null;
        return ResponseEntity.ok(cardService.toggleAvailability(user.getId(), id, available));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<CardSearchResponse>> searchCards(
            @RequestParam(required = false) String bank,
            @RequestParam(required = false) String variant,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean available,
            @RequestParam(required = false) BigDecimal minLimit,
            @RequestParam(required = false) BigDecimal maxLimit,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50));
        return ResponseEntity.ok(cardService.searchCards(
                bank, variant, platform, category, available, minLimit, maxLimit, pageable
        ));
    }
}
