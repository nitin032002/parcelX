package com.ansaritech.parcelx_spring_boot_backend.service;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.CreateParcelRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.Parcel;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStatus;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import com.ansaritech.parcelx_spring_boot_backend.exception.ParcelNotFoundException;
import com.ansaritech.parcelx_spring_boot_backend.mapper.ParcelMapper;
import com.ansaritech.parcelx_spring_boot_backend.repository.ParcelRepository;
import com.ansaritech.parcelx_spring_boot_backend.repository.UserAccountRepository;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ParcelService {
   private final ParcelRepository parcelRepository;
   private final ParcelMapper parcelMapper;
   private final UserAccountRepository userAccountRepository;
   private final ApplicationEventPublisher eventPublisher;
   private final EntityManager entityManager;

   @Transactional
   public ParcelResponse create(CreateParcelRequest request, String customerEmail) {
      UserAccount customer = findUser(customerEmail);
      Parcel parcel = this.parcelMapper.toEntity(request);
      parcel.assignCustomer(customer);
      parcel.recordInitialStatus(customer);
      this.parcelRepository.save(parcel);
      publishParcelUpdate(parcel);
      return this.parcelMapper.toResponse(parcel);
   }

   @Transactional(
      readOnly = true
   )
   public ParcelTrackingResponse findByTrackingNumber(String trackingNumber, String customerEmail) {
      String normalizedTrackingNumber = trackingNumber.trim().toUpperCase(Locale.ROOT);
      UserAccount customer = findUser(customerEmail);
      Parcel parcel = this.parcelRepository.findByTrackingNumber(normalizedTrackingNumber)
            .orElseThrow(() -> new ParcelNotFoundException(normalizedTrackingNumber));
      if (parcel.getCustomer() == null || !Objects.equals(parcel.getCustomer().getId(), customer.getId())) {
         throw new ParcelNotFoundException(normalizedTrackingNumber);
      }
      return this.parcelMapper.toTrackingResponse(parcel);
   }

   @Transactional(readOnly = true)
   public List<ParcelResponse> findMyParcels(String customerEmail) {
      UserAccount customer = findUser(customerEmail);
      return this.parcelRepository.findAllByCustomer_IdOrderByCreatedAtDesc(customer.getId()).stream()
            .map(this.parcelMapper::toResponse)
            .toList();
   }

   @Transactional(readOnly = true)
   public List<ParcelResponse> findAllParcels() {
      return this.parcelRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(this.parcelMapper::toResponse)
            .toList();
   }

   @Transactional(readOnly = true)
   public List<ParcelResponse> findAssignedParcels(String courierEmail) {
      UserAccount courier = findUser(courierEmail);
      if (!courier.getRole().isDeliveryAgent()) {
         throw new AccessDeniedException("Only delivery agents can view assigned parcels.");
      }
      return this.parcelRepository.findAllByAssignedCourier_IdOrderByCreatedAtDesc(courier.getId()).stream()
            .map(this.parcelMapper::toResponse)
            .toList();
   }

   @Transactional
   public ParcelResponse assignCourier(String trackingNumber, String courierEmail, String adminEmail) {
      Parcel parcel = findParcel(trackingNumber);
      if (courierEmail == null || courierEmail.isBlank()) {
         throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A delivery-agent email is required.");
      }
      UserAccount courier = findUser(courierEmail);
      UserAccount admin = findUser(adminEmail);
      if (admin.getRole() != UserRole.ADMIN) {
         throw new AccessDeniedException("Only an admin can assign a delivery agent.");
      }
      if (!courier.getRole().isDeliveryAgent()) {
         throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The selected account is not a delivery agent.");
      }
      if (parcel.getStatus() != ParcelStatus.BOOKED) {
         throw new ResponseStatusException(HttpStatus.CONFLICT, "Only booked parcels can be assigned or reassigned.");
      }
      if (parcel.getAssignedCourier() != null && Objects.equals(parcel.getAssignedCourier().getId(), courier.getId())) {
         return this.parcelMapper.toResponse(parcel);
      }
      parcel.assignCourier(courier, admin);
      publishParcelUpdate(parcel);
      return this.parcelMapper.toResponse(parcel);
   }

   @Transactional
   public ParcelResponse updateCourierStatus(String trackingNumber, ParcelStatus nextStatus, String courierEmail) {
      return updateCourierStatus(trackingNumber, nextStatus, courierEmail, null);
   }

   @Transactional
   public ParcelResponse updateCourierStatus(String trackingNumber, ParcelStatus nextStatus, String courierEmail, String note) {
      Parcel parcel = findParcel(trackingNumber);
      UserAccount courier = findUser(courierEmail);
      if (!courier.getRole().isDeliveryAgent()) {
         throw new AccessDeniedException("Only delivery agents can update parcel status.");
      }
      if (parcel.getAssignedCourier() == null || !parcel.getAssignedCourier().getId().equals(courier.getId())) {
         throw new AccessDeniedException("This parcel is not assigned to the authenticated courier.");
      }
      if (!isNextStatus(parcel.getStatus(), nextStatus)) {
         throw new ResponseStatusException(HttpStatus.CONFLICT,
               "Courier status updates must follow the shipment lifecycle in order.");
      }
      parcel.updateStatus(nextStatus, courier, note == null || note.isBlank() ? null : note.trim());
      publishParcelUpdate(parcel);
      return this.parcelMapper.toResponse(parcel);
   }

   @Transactional
   public ParcelResponse cancelParcel(String trackingNumber, String adminEmail) {
      Parcel parcel = findParcel(trackingNumber);
      UserAccount admin = findUser(adminEmail);
      ensureNotTerminal(parcel);
      parcel.updateStatus(ParcelStatus.CANCELLED, admin);
      publishParcelUpdate(parcel);
      return this.parcelMapper.toResponse(parcel);
   }

   @Transactional
   public ParcelResponse cancelOwnParcel(String trackingNumber, String customerEmail) {
      Parcel parcel = findParcel(trackingNumber);
      UserAccount customer = findUser(customerEmail);
      if (parcel.getCustomer() == null || !parcel.getCustomer().getId().equals(customer.getId())) {
         throw new AccessDeniedException("This parcel does not belong to the authenticated customer.");
      }
      if (parcel.getStatus() != ParcelStatus.BOOKED) {
         throw new ResponseStatusException(HttpStatus.CONFLICT,
               "Customers can cancel a parcel only before it has been picked up.");
      }
      parcel.updateStatus(ParcelStatus.CANCELLED, customer);
      publishParcelUpdate(parcel);
      return this.parcelMapper.toResponse(parcel);
   }

   private void publishParcelUpdate(Parcel parcel) {
      this.entityManager.flush();
      ParcelTrackingResponse tracking = this.parcelMapper.toTrackingResponse(parcel);
      if (tracking.customerEmail() != null) {
         this.eventPublisher.publishEvent(new ParcelUpdateEmailEvent(tracking.customerEmail(), tracking));
      }
   }

   private Parcel findParcel(String trackingNumber) {
      String normalizedTrackingNumber = trackingNumber.trim().toUpperCase(Locale.ROOT);
      return this.parcelRepository.findByTrackingNumber(normalizedTrackingNumber)
            .orElseThrow(() -> new ParcelNotFoundException(normalizedTrackingNumber));
   }

   private UserAccount findUser(String email) {
      return this.userAccountRepository.findByEmail(email.trim().toLowerCase(Locale.ROOT))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account was not found."));
   }

   private void ensureNotTerminal(Parcel parcel) {
      if (parcel.getStatus() == ParcelStatus.DELIVERED || parcel.getStatus() == ParcelStatus.CANCELLED) {
         throw new ResponseStatusException(HttpStatus.CONFLICT, "A completed parcel cannot be reassigned or cancelled.");
      }
   }

   private boolean isNextStatus(ParcelStatus currentStatus, ParcelStatus nextStatus) {
      return switch (currentStatus) {
         case BOOKED -> nextStatus == ParcelStatus.PICKED_UP;
         case PICKED_UP -> nextStatus == ParcelStatus.IN_TRANSIT;
         case IN_TRANSIT -> nextStatus == ParcelStatus.OUT_FOR_DELIVERY;
         case OUT_FOR_DELIVERY -> nextStatus == ParcelStatus.DELIVERED || nextStatus == ParcelStatus.DELIVERY_FAILED;
         case DELIVERY_FAILED -> nextStatus == ParcelStatus.OUT_FOR_DELIVERY;
         case DELIVERED, CANCELLED -> false;
      };
   }
}
