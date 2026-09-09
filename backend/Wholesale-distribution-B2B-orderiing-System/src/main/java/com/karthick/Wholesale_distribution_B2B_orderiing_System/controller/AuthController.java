package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.LoginRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.LoginResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.User;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(
            @Valid @RequestBody LoginRequestDTO request) {

        String token = userService.login(
                request.getUsername(),
                request.getPassword()
        );

        User user = userService.getByUsername(
                request.getUsername()
        );

        Long dealerId = null;

        if (user.getRole().name().equals("DEALER")) {

            Dealer dealer = user.getDealer();

            if (dealer != null) {
                dealerId = dealer.getId();
            }
        }

        return ResponseEntity.ok(
                new LoginResponseDTO(
                        token,
                        user.getUsername(),
                        user.getRole().name(),
                        dealerId
                )
        );
    }
}