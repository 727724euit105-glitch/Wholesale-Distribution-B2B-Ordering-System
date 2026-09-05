package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

public class OrderItemResponseDTO {
    private Long id;
    private String productName;
    private Integer quantity;
    private Double unitPrice;
    private Double subtotal;
    private Double grossSubtotal;
    private Double discountAmount;
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Double getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(Double unitPrice) {
        this.unitPrice = unitPrice;
    }

    public Double getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(Double subtotal) {
        this.subtotal = subtotal;
    }
    public Double getGrossSubtotal() {
        return grossSubtotal;
    }

    public void setGrossSubtotal(Double grossSubtotal) {
        this.grossSubtotal = grossSubtotal;
    }

    public Double getDiscountAmount() {
        return discountAmount;
    }

    public void setDiscountAmount(Double discountAmount) {
        this.discountAmount = discountAmount;
    }

}
