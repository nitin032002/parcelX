package com.ansaritech.parcelx_spring_boot_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.NoSuchElementException;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(
   name = "parcels"
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Parcel {
   @Id
   @GeneratedValue(
      strategy = GenerationType.IDENTITY
   )
   private Long id;
   @Column(
      name = "tracking_number",
      nullable = false,
      unique = true,
      length = 32
   )
   private String trackingNumber;
   @Column(length = 500)
   private String description;
   @Column(
      name = "weight_kg",
      nullable = false,
      precision = 8,
      scale = 2
   )
   private BigDecimal weightKg;
   @Enumerated(EnumType.STRING)
   @Column(
      nullable = false,
      length = 32
   )
   private ParcelStatus status;
   @Column(
      name = "created_at",
      nullable = false,
      updatable = false
   )
   private Instant createdAt;
   @Column(
      name = "updated_at",
      nullable = false
   )
   private Instant updatedAt;
   @ManyToOne(fetch = FetchType.LAZY)
   @JoinColumn(name = "customer_id")
   private UserAccount customer;
   @ManyToOne(fetch = FetchType.LAZY)
   @JoinColumn(name = "assigned_courier_id")
   private UserAccount assignedCourier;
   @OneToMany(mappedBy = "parcel", cascade = CascadeType.ALL, orphanRemoval = true)
   private List<ParcelStop> stops = new ArrayList<>();
   @OneToMany(mappedBy = "parcel", cascade = CascadeType.ALL, orphanRemoval = true)
   @OrderBy("changedAt ASC, id ASC")
   private List<ParcelStatusEvent> statusHistory = new ArrayList<>();
   @OneToMany(mappedBy = "parcel", cascade = CascadeType.ALL, orphanRemoval = true)
   @OrderBy("assignedAt ASC, id ASC")
   private List<ParcelAssignmentEvent> assignmentHistory = new ArrayList<>();

   public Parcel(String senderName, String senderPhone, String recipientName, String recipientPhone, String pickupAddress, String deliveryAddress, BigDecimal weightKg, String description) {
      this.weightKg = weightKg;
      this.description = description;
      this.status = ParcelStatus.BOOKED;
      this.stops.add(new ParcelStop(this, ParcelStopType.PICKUP, senderName, senderPhone, pickupAddress));
      this.stops.add(new ParcelStop(this, ParcelStopType.DELIVERY, recipientName, recipientPhone, deliveryAddress));
   }

   public ParcelStop getStop(ParcelStopType stopType) {
      return this.stops.stream()
            .filter(stop -> stop.getStopType() == stopType)
            .findFirst()
            .orElseThrow(() -> new NoSuchElementException("Parcel is missing its " + stopType + " stop."));
   }

   @PrePersist
   void onCreate() {
      Instant now = Instant.now();
      this.createdAt = now;
      this.updatedAt = now;
      if (this.trackingNumber == null) {
         String var10001 = UUID.randomUUID().toString().replace("-", "");
         this.trackingNumber = "PX" + var10001.substring(0, 20).toUpperCase();
      }

   }

   @PreUpdate
   void onUpdate() {
      this.updatedAt = Instant.now();
   }

   public void assignCustomer(UserAccount customer) {
      this.customer = customer;
   }

   public void assignCourier(UserAccount courier, UserAccount assignedBy) {
      this.assignedCourier = courier;
      this.assignmentHistory.add(new ParcelAssignmentEvent(this, courier, assignedBy));
   }

   public void updateStatus(ParcelStatus status, UserAccount changedBy) {
      this.updateStatus(status, changedBy, null);
   }

   public void updateStatus(ParcelStatus status, UserAccount changedBy, String note) {
      this.status = status;
      this.statusHistory.add(new ParcelStatusEvent(this, status, changedBy, note));
   }

   public void recordInitialStatus(UserAccount changedBy) {
      this.statusHistory.add(new ParcelStatusEvent(this, this.status, changedBy));
   }
}
