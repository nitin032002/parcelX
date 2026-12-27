package com.ansaritech.parcelx_spring_boot_backend.controller;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.CreateParcelRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;
import com.ansaritech.parcelx_spring_boot_backend.service.ParcelService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping({"/api/parcels"})
@RequiredArgsConstructor
public class ParcelController {
   private final ParcelService parcelService;

   @PostMapping
   public ResponseEntity<ParcelResponse> create(
         @RequestBody @Valid CreateParcelRequest request,
         Authentication authentication) {
      ParcelResponse response = this.parcelService.create(request, authentication.getName());
      URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{trackingNumber}").buildAndExpand(new Object[]{response.trackingNumber()}).toUri();
      return ResponseEntity.created(location).body(response);
   }

   @GetMapping({"", "/mine"})
   public List<ParcelResponse> findMyParcels(Authentication authentication) {
      return this.parcelService.findMyParcels(authentication.getName());
   }

   @PatchMapping("/{trackingNumber}/cancel")
   public ParcelResponse cancelOwnParcel(
         @PathVariable String trackingNumber,
         Authentication authentication) {
      return this.parcelService.cancelOwnParcel(trackingNumber, authentication.getName());
   }

   @GetMapping("/{trackingNumber}")
   public ParcelTrackingResponse findByTrackingNumber(
         @PathVariable String trackingNumber,
         Authentication authentication) {
      return this.parcelService.findByTrackingNumber(trackingNumber, authentication.getName());
   }
}
