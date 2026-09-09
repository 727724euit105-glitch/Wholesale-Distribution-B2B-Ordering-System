package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.ReturnService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/returns")
public class ReturnController {

    @Autowired
    private ReturnService returnService;


    // =========================================================
    // CREATE RETURN
    // DEALER ONLY
    // =========================================================

    @PostMapping
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ReturnResponseDTO> createReturn(
            @Valid @RequestBody ReturnRequestDTO dto) {

        return new ResponseEntity<>(
                returnService.createReturn(dto),
                HttpStatus.CREATED
        );
    }


    // =========================================================
    // GET ALL RETURNS
    // ADMIN + SALESPERSON + DEALER
    // =========================================================

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public ResponseEntity<List<ReturnResponseDTO>> getAllReturns() {

        return ResponseEntity.ok(
                returnService.getAllReturns()
        );
    }


    // =========================================================
    // GET RETURN BY ID
    // ADMIN + SALESPERSON + DEALER
    // =========================================================

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public ResponseEntity<ReturnResponseDTO> getReturnById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.getReturnById(id)
        );
    }


    // =========================================================
    // GET RETURNS BY ORDER
    // ADMIN + SALESPERSON + DEALER
    // =========================================================

    @GetMapping("/order/{orderId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public ResponseEntity<List<ReturnResponseDTO>> getReturnsByOrder(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                returnService.getReturnsByOrder(orderId)
        );
    }


    // =========================================================
    // APPROVE RETURN
    // ADMIN + SALESPERSON ONLY
    // =========================================================

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<ReturnResponseDTO> approveReturn(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.approveReturn(id)
        );
    }


    // =========================================================
    // REJECT RETURN
    // ADMIN + SALESPERSON ONLY
    // =========================================================

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<ReturnResponseDTO> rejectReturn(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.rejectReturn(id)
        );
    }


    // =========================================================
    // COMPLETE RETURN
    // ADMIN + SALESPERSON ONLY
    // =========================================================

    @PutMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<ReturnResponseDTO> completeReturn(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.completeReturn(id)
        );
    }


    // =========================================================
    // DELETE RETURN
    // ADMIN ONLY
    // =========================================================

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteReturn(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.deleteReturn(id)
        );
    }
}