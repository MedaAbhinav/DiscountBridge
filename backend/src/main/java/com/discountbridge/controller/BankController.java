package com.discountbridge.controller;

import com.discountbridge.dto.response.BankDto;
import com.discountbridge.service.CardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/banks")
@RequiredArgsConstructor
public class BankController {

    private final CardService cardService;

    @GetMapping
    public ResponseEntity<List<BankDto>> listBanks() {
        return ResponseEntity.ok(cardService.getActiveBanks());
    }
}
