package com.ansaritech.parcelx_spring_boot_backend.dto.response;

public sealed interface LoginResponse permits AuthResponse, OtpChallengeResponse {
}