package com.ansaritech.parcelx_spring_boot_backend.controller;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.AssignCourierRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelResponse;
import com.ansaritech.parcelx_spring_boot_backend.service.ParcelService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/parcels")
@RequiredArgsConstructor
public class AdminParcelController {
    private final ParcelService parcelService;

    @GetMapping
    public List<ParcelResponse> findAll() {
        return parcelService.findAllParcels();
    }

    @PutMapping({"/{trackingNumber}/courier", "/{trackingNumber}/assignment"})
    public ParcelResponse assignCourier(
            @PathVariable String trackingNumber,
            @Valid @RequestBody AssignCourierRequest request,
            Authentication authentication) {
        return parcelService.assignCourier(trackingNumber, request.agentEmail(), authentication.getName());
    }

    @PatchMapping("/{trackingNumber}/cancel")
    public ParcelResponse cancel(
            @PathVariable String trackingNumber,
            Authentication authentication) {
        return parcelService.cancelParcel(trackingNumber, authentication.getName());
    }
}