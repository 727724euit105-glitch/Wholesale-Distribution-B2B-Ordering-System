package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

public class SalespersonTripDashboardResponseDTO {

    private Long salespersonId;
    private String salespersonName;
    private String mobile;
    private Boolean active;

    private Long dealerCount;
    private Long beatCount;
    private Long vanTripCount;

    private Long plannedTripCount;
    private Long startedTripCount;
    private Long completedTripCount;
    private Long cancelledTripCount;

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

    public String getMobile() {
        return mobile;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public Long getDealerCount() {
        return dealerCount;
    }

    public void setDealerCount(Long dealerCount) {
        this.dealerCount = dealerCount;
    }

    public Long getBeatCount() {
        return beatCount;
    }

    public void setBeatCount(Long beatCount) {
        this.beatCount = beatCount;
    }

    public Long getVanTripCount() {
        return vanTripCount;
    }

    public void setVanTripCount(Long vanTripCount) {
        this.vanTripCount = vanTripCount;
    }

    public Long getPlannedTripCount() {
        return plannedTripCount;
    }

    public void setPlannedTripCount(Long plannedTripCount) {
        this.plannedTripCount = plannedTripCount;
    }

    public Long getStartedTripCount() {
        return startedTripCount;
    }

    public void setStartedTripCount(Long startedTripCount) {
        this.startedTripCount = startedTripCount;
    }

    public Long getCompletedTripCount() {
        return completedTripCount;
    }

    public void setCompletedTripCount(Long completedTripCount) {
        this.completedTripCount = completedTripCount;
    }

    public Long getCancelledTripCount() {
        return cancelledTripCount;
    }

    public void setCancelledTripCount(Long cancelledTripCount) {
        this.cancelledTripCount = cancelledTripCount;
    }
}