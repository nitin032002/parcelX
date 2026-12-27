package com.ansaritech.parcelx_spring_boot_backend.service;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;

public interface MailGateway {
    void sendOtp(String recipient, String code, int expirationMinutes);

    void sendParcelUpdate(String recipient, ParcelTrackingResponse parcel);
}