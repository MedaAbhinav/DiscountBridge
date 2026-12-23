package com.discountbridge.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BankDto {
    private String id;
    private String name;
    private String code;
    private String logoUrl;
    @JsonProperty("isActive")
    private boolean isActive;
}
