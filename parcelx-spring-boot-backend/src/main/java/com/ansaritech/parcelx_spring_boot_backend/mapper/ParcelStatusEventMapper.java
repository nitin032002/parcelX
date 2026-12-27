package com.ansaritech.parcelx_spring_boot_backend.mapper;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelStatusEventResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStatusEvent;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ParcelStatusEventMapper {
    @Mapping(target = "actorRole", source = "changedBy.role")
    ParcelStatusEventResponse toResponse(ParcelStatusEvent event);
}