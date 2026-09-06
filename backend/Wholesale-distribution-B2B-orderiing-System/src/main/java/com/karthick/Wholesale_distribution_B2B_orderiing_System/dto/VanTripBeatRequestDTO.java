package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public class VanTripBeatRequestDTO {

    @NotEmpty(message = "At least one beat is required")
    private List<Long> beatIds;

    public List<Long> getBeatIds() {
        return beatIds;
    }

    public void setBeatIds(List<Long> beatIds) {
        this.beatIds = beatIds;
    }
}