package com.ansaritech.parcelx_spring_boot_backend.mapper;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelAssignmentEventResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelAssignmentEvent;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ParcelAssignmentEventMapper {
    @Mapping(target = "deliveryAgentEmail", source = "deliveryAgent.email")
    @Mapping(target = "assignedByEmail", source = "assignedBy.email")
    ParcelAssignmentEventResponse toResponse(ParcelAssignmentEvent event);
}