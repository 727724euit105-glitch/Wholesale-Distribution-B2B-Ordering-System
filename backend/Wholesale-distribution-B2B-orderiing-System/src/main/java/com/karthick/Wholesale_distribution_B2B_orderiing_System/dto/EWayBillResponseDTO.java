package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EWayBillStatus;

import java.time.LocalDateTime;

public class EWayBillResponseDTO {

    private Long id;
    private Long eInvoiceId;
    private String ewayBillNumber;
    private String transportMode;
    private String vehicleNumber;
    private String transporterName;
    private LocalDateTime generatedAt;
    private EWayBillStatus status;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEInvoiceId() {
        return eInvoiceId;
    }

    public void setEInvoiceId(Long eInvoiceId) {
        this.eInvoiceId = eInvoiceId;
    }

    public String getEwayBillNumber() {
        return ewayBillNumber;
    }

    public void setEwayBillNumber(String ewayBillNumber) {
        this.ewayBillNumber = ewayBillNumber;
    }

    public String getTransportMode() {
        return transportMode;
    }

    public void setTransportMode(String transportMode) {
        this.transportMode = transportMode;
    }

    public String getVehicleNumber() {
        return vehicleNumber;
    }

    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }

    public String getTransporterName() {
        return transporterName;
    }

    public void setTransporterName(String transporterName) {
        this.transporterName = transporterName;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }

    public EWayBillStatus getStatus() {
        return status;
    }

    public void setStatus(EWayBillStatus status) {
        this.status = status;
    }
}