package com.ansaritech.parcelx_spring_boot_backend.mapper;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.StaffAccountResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserAccountMapper {
    StaffAccountResponse toStaffAccountResponse(UserAccount userAccount);
}