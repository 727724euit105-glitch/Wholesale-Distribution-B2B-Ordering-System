package com.karthick.Wholesale_distribution_B2B_orderiing_System.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "e_invoices")
public class EInvoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "invoice_id", nullable = false, unique = true)
    private Invoice invoice;

    @Column(unique = true)
    private String irn;

    private String acknowledgementNumber;

    private LocalDateTime acknowledgementDate;

    private LocalDateTime irnGeneratedAt;

    private LocalDateTime irnCancelledAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EInvoiceStatus status;

    private String cancellationReason;

    private String cancellationRemarks;

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Invoice getInvoice() {
        return invoice;
    }

    public void setInvoice(Invoice invoice) {
        this.invoice = invoice;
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