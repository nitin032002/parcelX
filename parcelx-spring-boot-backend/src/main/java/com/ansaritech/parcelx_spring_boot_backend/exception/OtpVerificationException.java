package com.ansaritech.parcelx_spring_boot_backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class OtpVerificationException extends ResponseStatusException {
    public OtpVerificationException(HttpStatus status, String reason) {
        super(status, reason);
    }
}