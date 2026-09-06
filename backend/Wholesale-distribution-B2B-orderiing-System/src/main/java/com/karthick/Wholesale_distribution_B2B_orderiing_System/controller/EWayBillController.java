package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.EWayBillService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/e-way-bills")
public class EWayBillController {

    @Autowired
    private EWayBillService eWayBillService;


    @PostMapping("/e-invoice/{eInvoiceId}")
    public ResponseEntity<EWayBillResponseDTO> generateEWayBill(
            @PathVariable Long eInvoiceId,
            @Valid @RequestBody EWayBillRequestDTO dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        eWayBillService.generateEWayBill(
                                eInvoiceId,
                                dto
                        )
                );
    }


    @GetMapping("/{id}")
    public ResponseEntity<EWayBillResponseDTO> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                eWayBillService.getById(id)
        );
    }


    @GetMapping("/e-invoice/{eInvoiceId}")
    public ResponseEntity<EWayBillResponseDTO>
    getByEInvoiceId(
            @PathVariable Long eInvoiceId) {

        return ResponseEntity.ok(
                eWayBillService.getByEInvoiceId(
                        eInvoiceId
                )
        );
    }
}