package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.InventoryRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.InventoryResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventory")
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @GetMapping
    public List<InventoryResponseDTO> getAllInventory() {
        return inventoryService.getAllInventory();
    }
    @PostMapping
    public ResponseEntity<String> addInventory(
            @Valid @RequestBody InventoryRequestDTO dto) {

        inventoryService.addInventory(dto);

        return ResponseEntity.ok("Inventory Added Successfully");
    }
    @GetMapping("/product/{productId}")
    public ResponseEntity<InventoryResponseDTO> getInventoryByProductId( @PathVariable Long productId) {
        return ResponseEntity.ok( inventoryService.getInventoryByProductId(productId) );
    }
    @PutMapping("/{id}")
    public ResponseEntity<InventoryResponseDTO> updateInventory(
            @PathVariable Long id,
            @Valid @RequestBody InventoryRequestDTO dto) {

        return ResponseEntity.ok(
                inventoryService.updateInventory(id, dto)
        );
    }
    @DeleteMapping("/{id}")
    public String deleteInventory(@PathVariable Long id) {

        inventoryService.deleteInventory(id);

        return "Inventory Deleted Successfully";
    }

    @GetMapping("/status/{status}")
    public List<InventoryResponseDTO> getInventoryByStatus(
            @PathVariable String status) {

        return inventoryService.getInventoryByStatus(status);
    }
}