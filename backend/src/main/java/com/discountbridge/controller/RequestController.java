package com.discountbridge.controller;

import com.discountbridge.dto.request.CommissionPreviewRequest;
import com.discountbridge.dto.request.CreateDiscountRequestDto;
import com.discountbridge.dto.response.CommissionBreakdownDto;
import com.discountbridge.dto.response.DiscountRequestResponse;
import com.discountbridge.entity.User;
import com.discountbridge.service.CommissionService;
import com.discountbridge.service.MatchingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class RequestController {

    private final MatchingService matchingService;
    private final CommissionService commissionService;

    @PostMapping("/preview")
    public ResponseEntity<CommissionBreakdownDto> previewBreakdown(
            @Valid @RequestBody CommissionPreviewRequest request
    ) {
        return ResponseEntity.ok(commissionService.calculate(
                request.getOriginalPrice(),
                request.getBankDiscount()
        ));
    }

    @PostMapping
    public ResponseEntity<DiscountRequestResponse> createRequest(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateDiscountRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(matchingService.createRequest(user.getId(), request));
    }

    @GetMapping("/my")
    public ResponseEntity<Page<DiscountRequestResponse>> getMyRequests(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50));
        return ResponseEntity.ok(matchingService.getMyRequests(user.getId(), pageable));
    }

    @GetMapping("/incoming")
    public ResponseEntity<Page<DiscountRequestResponse>> getIncomingRequests(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50));
        return ResponseEntity.ok(matchingService.getIncomingRequests(user.getId(), pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DiscountRequestResponse> getRequestById(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(matchingService.getRequestById(user.getId(), id));
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<DiscountRequestResponse> acceptRequest(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(matchingService.acceptRequest(user.getId(), id));
    }

    @PostMapping("/{id}/decline")
    public ResponseEntity<DiscountRequestResponse> declineRequest(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(matchingService.declineRequest(user.getId(), id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<DiscountRequestResponse> cancelRequest(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(matchingService.cancelRequest(user.getId(), id));
    }
}
