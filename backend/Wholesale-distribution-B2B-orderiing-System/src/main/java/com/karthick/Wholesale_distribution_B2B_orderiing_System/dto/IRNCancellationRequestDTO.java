package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import jakarta.validation.constraints.NotBlank;

public class IRNCancellationRequestDTO {

    @NotBlank(message = "Cancellation reason is required")
    private String reason;

    @NotBlank(message = "Cancellation remarks are required")
    private String remarks;

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}