package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.InventoryRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.InventoryResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Inventory;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Product;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ProductNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.InventoryRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

import java.time.LocalDateTime;

@Service
public class InventoryService {
    @Autowired
    private InventoryRepository inventoryRepository;
    @Autowired
    private ProductRepository productRepository;
    public InventoryResponseDTO addInventory(InventoryRequestDTO dto) {

        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() ->
                        new ProductNotFoundException("Product Not Found"));

        Inventory inventory = convertToEntity(dto, product);

        Inventory savedInventory =
                inventoryRepository.save(inventory);

        return convertToDTO(savedInventory);
    }
    public List<InventoryResponseDTO> getAllInventory() {

        return inventoryRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }
    private Inventory convertToEntity(
            InventoryRequestDTO dto,
            Product product) {

        Inventory inventory = new Inventory();

        inventory.setProduct(product);
        inventory.setCurrentStock(dto.getCurrentStock());
        inventory.setMinimumStock(dto.getMinimumStock());

        updateStockStatus(inventory);

        inventory.setLastUpdated(LocalDateTime.now());

        return inventory;
    }

    private InventoryResponseDTO convertToDTO(Inventory inventory){
        InventoryResponseDTO dto=new InventoryResponseDTO();
        dto.setId(inventory.getId());
        dto.setProductName(inventory.getProduct().getProductName());
        dto.setCurrentStock(inventory.getCurrentStock());
        dto.setMinimumStock(inventory.getMinimumStock());
        dto.setStockStatus(inventory.getStockStatus());
        dto.setLastUpdated(inventory.getLastUpdated());
        return dto;
    }
    public InventoryResponseDTO updateInventory(
            Long id,
            InventoryRequestDTO dto) {

        Inventory inventory = inventoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Inventory Not Found"));

        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product Not Found"));

        inventory.setProduct(product);
        inventory.setCurrentStock(dto.getCurrentStock());
        inventory.setMinimumStock(dto.getMinimumStock());

        updateStockStatus(inventory);

        inventory.setLastUpdated(LocalDateTime.now());

        Inventory updatedInventory =
                inventoryRepository.save(inventory);

        return convertToDTO(updatedInventory);
    }
    private void updateStockStatus(Inventory inventory) {

        int currentStock = inventory.getCurrentStock();
        int minimumStock = inventory.getMinimumStock();

        if (currentStock == 0) {

            inventory.setStockStatus("OUT_OF_STOCK");

        } else if (currentStock <= minimumStock) {

            inventory.setStockStatus("LOW_STOCK");

        } else {

            inventory.setStockStatus("IN_STOCK");
        }
    }
    public void deleteInventory(Long id) {

        Inventory inventory = inventoryRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Inventory Not Found"));

        inventoryRepository.delete(inventory);
    }
    public InventoryResponseDTO getInventoryByProductId(Long productId) {
        Inventory inventory = inventoryRepository .findByProductId(productId)
            .orElseThrow(() ->
                    new ResourceNotFoundException( "Inventory Not Found"));
        return convertToDTO(inventory); }
    public List<InventoryResponseDTO> getInventoryByStatus(String status) {
        return inventoryRepository.findByStockStatus(status)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }
}
