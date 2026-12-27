package com.ansaritech.parcelx_spring_boot_backend.repository;

import java.util.Optional;
import com.ansaritech.parcelx_spring_boot_backend.entity.Parcel;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParcelRepository extends JpaRepository<Parcel, Long> {
   @EntityGraph(attributePaths = "stops")
   Optional<Parcel> findByTrackingNumber(String trackingNumber);

   @EntityGraph(attributePaths = "stops")
   java.util.List<Parcel> findAllByOrderByCreatedAtDesc();

   @EntityGraph(attributePaths = "stops")
   java.util.List<Parcel> findAllByCustomer_IdOrderByCreatedAtDesc(Long customerId);

   @EntityGraph(attributePaths = "stops")
   java.util.List<Parcel> findAllByAssignedCourier_IdOrderByCreatedAtDesc(Long courierId);
}
