package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.*;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.SalespersonService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/salespersons")
public class SalespersonController {

    @Autowired
    private SalespersonService salespersonService;


    @PostMapping
    public ResponseEntity<SalespersonResponseDTO> addSalesperson(
            @Valid @RequestBody SalespersonRequestDTO dto) {

        return new ResponseEntity<>(
                salespersonService.addSalesperson(dto),
                HttpStatus.CREATED
        );
    }


    @GetMapping
    public ResponseEntity<List<SalespersonResponseDTO>>
    getAllSalespersons() {

        return ResponseEntity.ok(
                salespersonService.getAllSalespersons()
        );
    }


    @GetMapping("/{id}")
    public ResponseEntity<SalespersonResponseDTO>
    getSalespersonById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                salespersonService.getSalespersonById(id)
        );
    }


    @PutMapping("/{id}")
    public ResponseEntity<SalespersonResponseDTO>
    updateSalesperson(
            @PathVariable Long id,
            @Valid @RequestBody SalespersonRequestDTO dto) {

        return ResponseEntity.ok(
                salespersonService.updateSalesperson(id, dto)
        );
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSalesperson(
            @PathVariable Long id) {

        salespersonService.deleteSalesperson(id);

        return ResponseEntity.noContent().build();
    }


    @GetMapping("/active/{active}")
    public ResponseEntity<List<SalespersonResponseDTO>>
    getByActive(@PathVariable Boolean active) {

        return ResponseEntity.ok(
                salespersonService.getByActive(active)
        );
    }
    @GetMapping("/active")
    public ResponseEntity<List<SalespersonResponseDTO>> getActiveSalespersons() {

        return ResponseEntity.ok(
                salespersonService.getActiveSalespersons()
        );
    }
    @PutMapping("/{id}/status")
    public ResponseEntity<SalespersonResponseDTO> updateStatus(
            @PathVariable Long id,
            @RequestParam Boolean active) {

        return ResponseEntity.ok(
                salespersonService.updateStatus(id, active)
        );
    }

    @GetMapping("/search")
    public ResponseEntity<List<SalespersonResponseDTO>>
    searchByName(@RequestParam String name) {

        return ResponseEntity.ok(
                salespersonService.searchByName(name)
        );
    }
    @GetMapping("/{id}/dashboard")
    public ResponseEntity<SalespersonDashboardResponseDTO> getDashboard(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                salespersonService.getDashboard(id)
        );
    }
    @GetMapping("/{id}/dealers")
    public ResponseEntity<List<DealerResponseDTO>> getAssignedDealers(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                salespersonService.getAssignedDealers(id)
        );
    }
    @GetMapping("/{id}/trip-dashboard")
    public ResponseEntity<SalespersonTripDashboardResponseDTO>
    getTripDashboard(@PathVariable Long id) {

        return ResponseEntity.ok(
                salespersonService.getTripDashboard(id)
        );
    }
}