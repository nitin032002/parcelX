package com.ansaritech.parcelx_spring_boot_backend.dto.response;

import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;

public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresInSeconds,
        UserRole role) implements LoginResponse {
}
