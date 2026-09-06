package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

public class SalespersonDashboardResponseDTO {

    private Long salespersonId;
    private String salespersonName;
    private String mobile;
    private Boolean active;
    private Long dealerCount;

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
}