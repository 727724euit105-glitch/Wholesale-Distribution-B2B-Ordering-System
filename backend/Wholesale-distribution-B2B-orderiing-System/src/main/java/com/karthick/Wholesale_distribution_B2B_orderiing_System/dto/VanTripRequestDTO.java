package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTripStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class VanTripRequestDTO {

    @NotNull(message = "Trip date is required")
    private LocalDate tripDate;

    @NotNull(message = "Salesperson ID is required")
    private Long salespersonId;

    @NotBlank(message = "Vehicle number is required")
    private String vehicleNumber;

    @NotNull(message = "Trip status is required")
    private VanTripStatus status;

    public LocalDate getTripDate() {
        return tripDate;
    }

    public void setTripDate(LocalDate tripDate) {
        this.tripDate = tripDate;
    }

    public Long getSalespersonId() {
        return salespersonId;
    }

    public void setSalespersonId(Long salespersonId) {
        this.salespersonId = salespersonId;
    }

    public String getVehicleNumber() {
        return vehicleNumber;
    }

    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }

    public VanTripStatus getStatus() {
        return status;
    }

    public void setStatus(VanTripStatus status) {
        this.status = status;
    }
}