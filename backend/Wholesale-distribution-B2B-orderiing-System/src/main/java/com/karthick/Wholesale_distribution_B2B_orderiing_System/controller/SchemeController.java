package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.SchemeRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.SchemeResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.SchemeStatusRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.SchemeService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/schemes")
public class SchemeController {

    @Autowired
    private SchemeService schemeService;


    @PostMapping
    public ResponseEntity<SchemeResponseDTO> addScheme(
            @Valid @RequestBody SchemeRequestDTO dto) {

        return ResponseEntity.ok(
                schemeService.addScheme(dto)
        );
    }


    @GetMapping
    public ResponseEntity<List<SchemeResponseDTO>> getAllSchemes() {

        return ResponseEntity.ok(
                schemeService.getAllSchemes()
        );
    }


    @GetMapping("/{id}")
    public ResponseEntity<SchemeResponseDTO> getSchemeById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                schemeService.getSchemeById(id)
        );
    }


    @GetMapping("/product/{productId}")
    public ResponseEntity<List<SchemeResponseDTO>>
    getSchemesByProduct(
            @PathVariable Long productId) {

        return ResponseEntity.ok(
                schemeService.getSchemesByProduct(productId)
        );
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteScheme(
            @PathVariable Long id) {

        schemeService.deleteScheme(id);

        return ResponseEntity.ok(
                "Scheme Deleted Successfully"
        );
    }
    @PutMapping("/{id}/status")
    public ResponseEntity<SchemeResponseDTO> updateSchemeStatus(
            @PathVariable Long id,
            @Valid @RequestBody SchemeStatusRequestDTO dto) {

        return ResponseEntity.ok(
                schemeService.updateSchemeStatus(id, dto.getActive())
        );
    }
}