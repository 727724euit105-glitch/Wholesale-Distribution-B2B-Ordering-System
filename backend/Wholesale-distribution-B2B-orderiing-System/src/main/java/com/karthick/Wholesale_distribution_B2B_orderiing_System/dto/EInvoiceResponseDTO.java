package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoiceStatus;

import java.time.LocalDateTime;

public class EInvoiceResponseDTO {

    private Long id;

    private Long invoiceId;

    private String invoiceNumber;

    private String irn;

    private String acknowledgementNumber;

    private LocalDateTime acknowledgementDate;

    private LocalDateTime irnGeneratedAt;

    private LocalDateTime irnCancelledAt;

    private EInvoiceStatus status;

    private String cancellationReason;

    private String cancellationRemarks;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getInvoiceId() {
        return invoiceId;
    }

    public void setInvoiceId(Long invoiceId) {
        this.invoiceId = invoiceId;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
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

    public void setAcknowledgementNumber(String acknowledgementNumber) {
        this.acknowledgementNumber = acknowledgementNumber;
    }

    public LocalDateTime getAcknowledgementDate() {
        return acknowledgementDate;
    }

    public void setAcknowledgementDate(LocalDateTime acknowledgementDate) {
        this.acknowledgementDate = acknowledgementDate;
    }

    public LocalDateTime getIrnGeneratedAt() {
        return irnGeneratedAt;
    }

    public void setIrnGeneratedAt(LocalDateTime irnGeneratedAt) {
        this.irnGeneratedAt = irnGeneratedAt;
    }

    public LocalDateTime getIrnCancelledAt() {
        return irnCancelledAt;
    }

    public void setIrnCancelledAt(LocalDateTime irnCancelledAt) {
        this.irnCancelledAt = irnCancelledAt;
    }

    public EInvoiceStatus getStatus() {
        return status;
    }

    public void setStatus(EInvoiceStatus status) {
        this.status = status;
    }

    public String getCancellationReason() {
        return cancellationReason;
    }

    public void setCancellationReason(String cancellationReason) {
        this.cancellationReason = cancellationReason;
    }

    public String getCancellationRemarks() {
        return cancellationRemarks;
    }

    public void setCancellationRemarks(String cancellationRemarks) {
        this.cancellationRemarks = cancellationRemarks;
    }
}