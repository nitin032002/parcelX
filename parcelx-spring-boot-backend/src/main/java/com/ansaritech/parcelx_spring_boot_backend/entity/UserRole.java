package com.ansaritech.parcelx_spring_boot_backend.entity;

public enum UserRole {
    CUSTOMER,
    COURIER,
    DELIVERY_AGENT,
    ADMIN;

    public boolean isDeliveryAgent() {
        return this == COURIER || this == DELIVERY_AGENT;
    }
}
