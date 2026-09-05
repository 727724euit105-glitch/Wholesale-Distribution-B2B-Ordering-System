package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class OrderRequestDTO {

    @NotNull(message = "Dealer ID is required")
    private Long dealerId;

    @NotNull(message = "Order status is required")
    private OrderStatus status;

    @NotNull(message = "Order date is required")
    private LocalDate orderDate;

    public Long getDealerId() {
        return dealerId;
    }

    public void setDealerId(Long dealerId) {
        this.dealerId = dealerId;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public LocalDate getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(LocalDate orderDate) {
        this.orderDate = orderDate;
    }
}