package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import jakarta.validation.constraints.NotNull;

public class DealerSalespersonRequestDTO {

    @NotNull(message = "Salesperson ID is required")
    private Long salespersonId;

    public Long getSalespersonId() {
        return salespersonId;
    }

    public void setSalespersonId(Long salespersonId) {
        this.salespersonId = salespersonId;
    }
}