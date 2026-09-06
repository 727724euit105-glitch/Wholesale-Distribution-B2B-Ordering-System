package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public class VanTripDealerRequestDTO {

    @NotEmpty(message = "At least one dealer is required")
    private List<Long> dealerIds;

    public List<Long> getDealerIds() {
        return dealerIds;
    }

    public void setDealerIds(List<Long> dealerIds) {
        this.dealerIds = dealerIds;
    }
}