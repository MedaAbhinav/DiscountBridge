package com.discountbridge.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.Set;

@Data
@Builder
public class AuthResponse {

    private UserDto user;
    private TokenDto tokens;

    @Data @Builder
    public static class UserDto {
        private String id;
        private String email;
        private String fullName;
        private String mobileNumber;
        private String profilePicture;
        private boolean emailVerified;
        private boolean onboardingCompleted;
        private Set<String> roles;
        private String createdAt;
    }

    @Data @Builder
    public static class TokenDto {
        private String accessToken;
        private String refreshToken;
        private String tokenType;
        private long expiresIn;
    }
}
