package com.ansaritech.parcelx_spring_boot_backend.service;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;

public record ParcelUpdateEmailEvent(String recipient, ParcelTrackingResponse parcel) {
}