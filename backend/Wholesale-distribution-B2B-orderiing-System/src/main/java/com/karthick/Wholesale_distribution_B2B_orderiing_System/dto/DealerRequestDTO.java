package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public class DealerRequestDTO {

    @NotBlank(message = "Dealer name is required")
    private String dealerName;

    @NotBlank(message = "Shop name is required")
    private String shopName;

    @Pattern(
            regexp = "^[0-9]{10}$",
            message = "Mobile number must contain exactly 10 digits"
    )
    private String mobile;

    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "GST number is required")
    private String gstNumber;

    @NotBlank(message = "Address is required")
    private String address;

    @NotNull(message = "Credit limit is required")
    @PositiveOrZero(message = "Credit limit cannot be negative")
    private BigDecimal creditLimit;

    private Long salespersonId;


    public String getDealerName() {
        return dealerName;
    }

    public void setDealerName(String dealerName) {
        this.dealerName = dealerName;
    }


    public String getShopName() {
        return shopName;
    }

    public void setShopName(String shopName) {
        this.shopName = shopName;
    }


    public String getMobile() {
        return mobile;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }


    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }


    public String getGstNumber() {
        return gstNumber;
    }

    public void setGstNumber(String gstNumber) {
        this.gstNumber = gstNumber;
    }


    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }


    public BigDecimal getCreditLimit() {
        return creditLimit;
    }

    public void setCreditLimit(BigDecimal creditLimit) {
        this.creditLimit = creditLimit;
    }


    public Long getSalespersonId() {
        return salespersonId;
    }

    public void setSalespersonId(Long salespersonId) {
        this.salespersonId = salespersonId;
    }
}