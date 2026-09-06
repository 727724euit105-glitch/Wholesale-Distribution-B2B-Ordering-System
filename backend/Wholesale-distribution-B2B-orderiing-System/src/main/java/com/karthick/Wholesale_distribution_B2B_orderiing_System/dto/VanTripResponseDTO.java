package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTripStatus;

import java.time.LocalDate;
import java.util.List;

public class VanTripResponseDTO {

    private Long id;
    private LocalDate tripDate;
    private Long salespersonId;
    private String salespersonName;
    private String vehicleNumber;
    private VanTripStatus status;
    private List<Long> beatIds;
    private List<String> beatNames;
    private List<Long> dealerIds;
    private List<String> dealerNames;
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getSalespersonName() {
        return salespersonName;
    }

    public void setSalespersonName(String salespersonName) {
        this.salespersonName = salespersonName;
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
    public List<Long> getBeatIds() {
        return beatIds;
    }

    public void setBeatIds(List<Long> beatIds) {
        this.beatIds = beatIds;
    }

    public List<String> getBeatNames() {
        return beatNames;
    }

    public void setBeatNames(List<String> beatNames) {
        this.beatNames = beatNames;
    }
    public List<Long> getDealerIds() {
        return dealerIds;
    }

    public void setDealerIds(List<Long> dealerIds) {
        this.dealerIds = dealerIds;
    }

    public List<String> getDealerNames() {
        return dealerNames;
    }

    public void setDealerNames(List<String> dealerNames) {
        this.dealerNames = dealerNames;
    }
}