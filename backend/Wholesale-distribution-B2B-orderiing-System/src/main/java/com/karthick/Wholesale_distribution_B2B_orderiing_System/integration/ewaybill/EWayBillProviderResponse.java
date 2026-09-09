package com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.ewaybill;

import java.time.LocalDateTime;

public class EWayBillProviderResponse {

    private String ewayBillNumber;

    private LocalDateTime generatedAt;

    public EWayBillProviderResponse() {
    }

    public EWayBillProviderResponse(
            String ewayBillNumber,
            LocalDateTime generatedAt) {

        this.ewayBillNumber =
                ewayBillNumber;

        this.generatedAt =
                generatedAt;
    }

    public String getEwayBillNumber() {
        return ewayBillNumber;
    }

    public void setEwayBillNumber(
            String ewayBillNumber) {

        this.ewayBillNumber =
                ewayBillNumber;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(
            LocalDateTime generatedAt) {

        this.generatedAt =
                generatedAt;
    }
}