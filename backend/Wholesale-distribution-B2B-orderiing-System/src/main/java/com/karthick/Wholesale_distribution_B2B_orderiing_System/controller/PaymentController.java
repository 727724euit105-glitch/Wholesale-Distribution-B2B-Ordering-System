package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.PaymentRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.PaymentResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<String> makePayment(
            @Valid @RequestBody PaymentRequestDTO dto) {

        paymentService.makePayment(dto);

        return ResponseEntity.ok(
                "Payment Recorded Successfully"
        );
    }

    // ADMIN and SALESPERSON can see all payments
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<List<PaymentResponseDTO>> getAllPayments() {

        return ResponseEntity.ok(
                paymentService.getAllPayments()
        );
    }

    // ADMIN, SALESPERSON and DEALER can access dealer payment history
    @GetMapping("/dealer/{dealerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public ResponseEntity<List<PaymentResponseDTO>> getPaymentsByDealer(
            @PathVariable Long dealerId) {

        return ResponseEntity.ok(
                paymentService.getPaymentsByDealer(dealerId)
        );
    }
}