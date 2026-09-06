package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.BeatStatus;

public class BeatResponseDTO {

    private Long id;
    private String beatName;
    private String area;
    private Long salespersonId;
    private String salespersonName;
    private BeatStatus status;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getSalespersonName() {
        return salespersonName;
    }

    public void setSalespersonName(String salespersonName) {
        this.salespersonName = salespersonName;
    }

    public BeatStatus getStatus() {
        return status;
    }

    public void setStatus(BeatStatus status) {
        this.status = status;
    }
}