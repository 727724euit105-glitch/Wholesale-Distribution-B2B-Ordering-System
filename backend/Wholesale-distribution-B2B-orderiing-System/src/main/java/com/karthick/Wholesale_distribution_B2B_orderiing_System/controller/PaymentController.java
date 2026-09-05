package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.PaymentRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping
    public ResponseEntity<String> makePayment(
            @Valid @RequestBody PaymentRequestDTO dto) {

        paymentService.makePayment(dto);

        return ResponseEntity.ok(
                "Payment Recorded Successfully"
        );
    }
}