package com.ansaritech.parcelx_spring_boot_backend.dto.response;

public record OtpChallengeResponse(String email, String message, int expiresInSeconds) implements LoginResponse {
}