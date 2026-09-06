package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.InvoiceResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.InvoiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/invoices")
public class InvoiceController {

    @Autowired
    private InvoiceService invoiceService;

    @PostMapping("/order/{orderId}")
    public ResponseEntity<InvoiceResponseDTO> generateInvoice(
            @PathVariable Long orderId) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(invoiceService.generateInvoice(orderId));
    }

    @GetMapping
    public ResponseEntity<List<InvoiceResponseDTO>> getAllInvoices() {

        return ResponseEntity.ok(
                invoiceService.getAllInvoices()
        );
    }
    @PutMapping("/{id}/cancel")
    public ResponseEntity<InvoiceResponseDTO> cancelInvoice(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                invoiceService.cancelInvoice(id)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceResponseDTO> getInvoiceById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                invoiceService.getInvoiceById(id)
        );
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<InvoiceResponseDTO> getInvoiceByOrderId(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                invoiceService.getInvoiceByOrderId(orderId)
        );
    }
}