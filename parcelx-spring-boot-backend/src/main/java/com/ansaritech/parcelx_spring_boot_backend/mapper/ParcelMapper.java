package com.ansaritech.parcelx_spring_boot_backend.mapper;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.CreateParcelRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.Parcel;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStopType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", uses = {ParcelStatusEventMapper.class, ParcelAssignmentEventMapper.class}, imports = ParcelStopType.class)
public interface ParcelMapper {
    default Parcel toEntity(CreateParcelRequest request) {
        if (request == null) {
            return null;
        }
        return new Parcel(
                request.senderName().trim(),
                request.senderPhone().trim(),
                request.recipientName().trim(),
                request.recipientPhone().trim(),
                request.pickupAddress().trim(),
                request.deliveryAddress().trim(),
                request.weightKg(),
                request.description() == null ? null : request.description().trim()
        );
    }

    @Mapping(target = "customerEmail", source = "customer.email")
    @Mapping(target = "assignedCourierEmail", source = "assignedCourier.email")
    @Mapping(target = "senderName", expression = "java(parcel.getStop(ParcelStopType.PICKUP).getContactName())")
    @Mapping(target = "senderPhone", expression = "java(parcel.getStop(ParcelStopType.PICKUP).getContactPhone())")
    @Mapping(target = "pickupAddress", expression = "java(parcel.getStop(ParcelStopType.PICKUP).getAddress())")
    @Mapping(target = "recipientName", expression = "java(parcel.getStop(ParcelStopType.DELIVERY).getContactName())")
    @Mapping(target = "recipientPhone", expression = "java(parcel.getStop(ParcelStopType.DELIVERY).getContactPhone())")
    @Mapping(target = "deliveryAddress", expression = "java(parcel.getStop(ParcelStopType.DELIVERY).getAddress())")
    ParcelResponse toResponse(Parcel parcel);

    @Mapping(target = "customerEmail", source = "customer.email")
    @Mapping(target = "assignedCourierEmail", source = "assignedCourier.email")
    @Mapping(target = "senderName", expression = "java(parcel.getStop(ParcelStopType.PICKUP).getContactName())")
    @Mapping(target = "senderPhone", expression = "java(parcel.getStop(ParcelStopType.PICKUP).getContactPhone())")
    @Mapping(target = "pickupAddress", expression = "java(parcel.getStop(ParcelStopType.PICKUP).getAddress())")
    @Mapping(target = "recipientName", expression = "java(parcel.getStop(ParcelStopType.DELIVERY).getContactName())")
    @Mapping(target = "recipientPhone", expression = "java(parcel.getStop(ParcelStopType.DELIVERY).getContactPhone())")
    @Mapping(target = "deliveryAddress", expression = "java(parcel.getStop(ParcelStopType.DELIVERY).getAddress())")
    @Mapping(target = "statusHistory", source = "statusHistory")
    @Mapping(target = "assignmentHistory", source = "assignmentHistory")
    ParcelTrackingResponse toTrackingResponse(Parcel parcel);
}