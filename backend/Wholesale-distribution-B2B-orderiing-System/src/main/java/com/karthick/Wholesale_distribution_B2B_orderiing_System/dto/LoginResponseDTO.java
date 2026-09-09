package com.karthick.Wholesale_distribution_B2B_orderiing_System.dto;

public class LoginResponseDTO {

    private String token;
    private String username;
    private String role;
    private Long dealerId;

    public LoginResponseDTO() {
    }

    public LoginResponseDTO(
            String token,
            String username,
            String role,
            Long dealerId) {

        this.token = token;
        this.username = username;
        this.role = role;
        this.dealerId = dealerId;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getDealerId() {
        return dealerId;
    }

    public void setDealerId(Long dealerId) {
        this.dealerId = dealerId;
    }
}