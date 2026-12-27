package com.ansaritech.parcelx_spring_boot_backend.controller;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.UpdateParcelStatusRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelResponse;
import com.ansaritech.parcelx_spring_boot_backend.service.ParcelService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/api/courier/parcels", "/api/delivery/parcels"})
@RequiredArgsConstructor
public class CourierParcelController {
    private final ParcelService parcelService;

    @GetMapping
    public List<ParcelResponse> findAssigned(Authentication authentication) {
        return parcelService.findAssignedParcels(authentication.getName());
    }

    @PatchMapping("/{trackingNumber}/status")
    public ParcelResponse updateStatus(
            @PathVariable String trackingNumber,
            @Valid @RequestBody UpdateParcelStatusRequest request,
            Authentication authentication) {
        return parcelService.updateCourierStatus(trackingNumber, request.status(), authentication.getName(), request.note());
    }
}