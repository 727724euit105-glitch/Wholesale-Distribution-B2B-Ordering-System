package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EInvoiceResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.IRNCancellationRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.EInvoiceService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/e-invoices")
public class EInvoiceController {

    @Autowired
    private EInvoiceService eInvoiceService;


    @PostMapping("/invoice/{invoiceId}/irn")
    public ResponseEntity<EInvoiceResponseDTO> generateIRN(
            @PathVariable Long invoiceId) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        eInvoiceService.generateIRN(invoiceId)
                );
    }


    @GetMapping
    public ResponseEntity<List<EInvoiceResponseDTO>>
    getAllEInvoices() {

        return ResponseEntity.ok(
                eInvoiceService.getAllEInvoices()
        );
    }


    @GetMapping("/{id}")
    public ResponseEntity<EInvoiceResponseDTO>
    getEInvoiceById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                eInvoiceService.getEInvoiceById(id)
        );
    }


    @GetMapping("/invoice/{invoiceId}")
    public ResponseEntity<EInvoiceResponseDTO>
    getEInvoiceByInvoiceId(
            @PathVariable Long invoiceId) {

        return ResponseEntity.ok(
                eInvoiceService.getEInvoiceByInvoiceId(invoiceId)
        );
    }


    @PutMapping("/{id}/cancel")
    public ResponseEntity<EInvoiceResponseDTO> cancelIRN(
            @PathVariable Long id,
            @Valid @RequestBody
            IRNCancellationRequestDTO dto) {

        return ResponseEntity.ok(
                eInvoiceService.cancelIRN(
                        id,
                        dto.getReason(),
                        dto.getRemarks()
                )
        );
    }
}