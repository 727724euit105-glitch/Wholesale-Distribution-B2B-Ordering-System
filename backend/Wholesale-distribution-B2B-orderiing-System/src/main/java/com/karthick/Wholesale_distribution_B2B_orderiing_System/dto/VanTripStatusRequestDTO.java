package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTripStatus;
import jakarta.validation.constraints.NotNull;

public class VanTripStatusRequestDTO {

    @NotNull(message = "Trip status is required")
    private VanTripStatus status;

    public VanTripStatus getStatus() {
        return status;
    }

    public void setStatus(VanTripStatus status) {
        this.status = status;
    }
}