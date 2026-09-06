package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.BeatStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class BeatRequestDTO {

    @NotBlank(message = "Beat name is required")
    private String beatName;

    @NotBlank(message = "Area is required")
    private String area;

    @NotNull(message = "Salesperson ID is required")
    private Long salespersonId;

    @NotNull(message = "Beat status is required")
    private BeatStatus status;

    public String getBeatName() {
        return beatName;
    }

    public void setBeatName(String beatName) {
        this.beatName = beatName;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public Long getSalespersonId() {
        return salespersonId;
    }

    public void setSalespersonId(Long salespersonId) {
        this.salespersonId = salespersonId;
    }

    public BeatStatus getStatus() {
        return status;
    }

    public void setStatus(BeatStatus status) {
        this.status = status;
    }
}