package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.ReturnService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/returns")
public class ReturnController {

    @Autowired
    private ReturnService returnService;


    // Create return request
    @PostMapping
    public ResponseEntity<ReturnResponseDTO> createReturn(
            @Valid @RequestBody ReturnRequestDTO dto) {

        return new ResponseEntity<>(
                returnService.createReturn(dto),
                HttpStatus.CREATED
        );
    }


    // Get all returns
    @GetMapping
    public ResponseEntity<List<ReturnResponseDTO>> getAllReturns() {

        return ResponseEntity.ok(
                returnService.getAllReturns()
        );
    }


    // Get return by ID
    @GetMapping("/{id}")
    public ResponseEntity<ReturnResponseDTO> getReturnById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.getReturnById(id)
        );
    }


    // Get returns by order
    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<ReturnResponseDTO>> getReturnsByOrder(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                returnService.getReturnsByOrder(orderId)
        );
    }


    // Approve return
    @PutMapping("/{id}/approve")
    public ResponseEntity<ReturnResponseDTO> approveReturn(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.approveReturn(id)
        );
    }


    // Reject return
    @PutMapping("/{id}/reject")
    public ResponseEntity<ReturnResponseDTO> rejectReturn(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.rejectReturn(id)
        );
    }


    // Complete return
    @PutMapping("/{id}/complete")
    public ResponseEntity<ReturnResponseDTO> completeReturn(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                returnService.completeReturn(id)
        );
    }
}