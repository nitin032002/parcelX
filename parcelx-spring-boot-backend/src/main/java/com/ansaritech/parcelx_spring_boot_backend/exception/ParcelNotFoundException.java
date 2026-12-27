package com.ansaritech.parcelx_spring_boot_backend.exception;

public class ParcelNotFoundException extends RuntimeException {
   public ParcelNotFoundException(String trackingNumber) {
      super("No parcel found for tracking number: " + trackingNumber);
   }
}
