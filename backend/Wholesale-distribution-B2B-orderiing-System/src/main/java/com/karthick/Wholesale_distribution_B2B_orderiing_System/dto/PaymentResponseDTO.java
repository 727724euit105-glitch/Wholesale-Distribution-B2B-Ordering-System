package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentResponseDTO {

    private Long id;
    private Long dealerId;
    private String dealerName;
    private BigDecimal amount;
    private LocalDateTime paymentDate;

    public PaymentResponseDTO() {
    }

    public PaymentResponseDTO(
            Long id,
            Long dealerId,
            String dealerName,
            BigDecimal amount,
            LocalDateTime paymentDate) {

        this.id = id;
        this.dealerId = dealerId;
        this.dealerName = dealerName;
        this.amount = amount;
        this.paymentDate = paymentDate;
    }

    public Long getId() {
        return id;
    }

    public Long getDealerId() {
        return dealerId;
    }

    public String getDealerName() {
        return dealerName;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public LocalDateTime getPaymentDate() {
        return paymentDate;
    }
}