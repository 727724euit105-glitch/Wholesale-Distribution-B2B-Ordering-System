package com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.einvoice;

import java.time.LocalDateTime;

public class EInvoiceProviderResponse {

    private String irn;

    private String acknowledgementNumber;

    private LocalDateTime acknowledgementDate;

    public EInvoiceProviderResponse() {
    }

    public EInvoiceProviderResponse(
            String irn,
            String acknowledgementNumber,
            LocalDateTime acknowledgementDate) {

        this.irn = irn;
        this.acknowledgementNumber = acknowledgementNumber;
        this.acknowledgementDate = acknowledgementDate;
    }

    public String getIrn() {
        return irn;
    }

    public void setIrn(String irn) {
        this.irn = irn;
    }

    public String getAcknowledgementNumber() {
        return acknowledgementNumber;
    }

    public void setAcknowledgementNumber(
            String acknowledgementNumber) {

        this.acknowledgementNumber =
                acknowledgementNumber;
    }

    public LocalDateTime getAcknowledgementDate() {
        return acknowledgementDate;
    }

    public void setAcknowledgementDate(
            LocalDateTime acknowledgementDate) {

        this.acknowledgementDate =
                acknowledgementDate;
    }
}