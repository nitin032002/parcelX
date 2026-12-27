package com.ansaritech.parcelx_spring_boot_backend.entity;

public enum ParcelStatus {
   BOOKED,
   PICKED_UP,
   IN_TRANSIT,
   OUT_FOR_DELIVERY,
   DELIVERED,
   DELIVERY_FAILED,
   CANCELLED;

   // $FF: synthetic method
   private static ParcelStatus[] $values() {
      return new ParcelStatus[]{BOOKED, PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, DELIVERY_FAILED, CANCELLED};
   }
}
