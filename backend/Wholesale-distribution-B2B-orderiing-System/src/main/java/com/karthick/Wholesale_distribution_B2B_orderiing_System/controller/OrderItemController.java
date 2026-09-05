package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderItemRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderItemResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderItemRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.OrderItemService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orderItems")
public class OrderItemController {
    @Autowired
    private OrderItemService orderItemService;
    @PostMapping
    public OrderItemResponseDTO addOrderItem(@Valid @RequestBody OrderItemRequestDTO dto){
        return orderItemService.addOrderItem(dto);
    }
    @GetMapping
    public List<OrderItemResponseDTO> getAllOrderItems(){
        return orderItemService.getAllOrderItems();
    }
    @GetMapping("/{id}")
    public OrderItemResponseDTO getOrderItemById(@PathVariable Long id){
        return orderItemService.getOrderItemById(id);
    }
    @GetMapping("/order/{orderId}")
    public List<OrderItemResponseDTO> getItemsByOrder(@PathVariable Long orderId){
        return orderItemService.getItemsByOrder(orderId);
    }
    @PutMapping("/{id}")
    public ResponseEntity<OrderItemResponseDTO> updateOrderItem(
            @PathVariable Long id,
            @Valid @RequestBody OrderItemRequestDTO dto) {

        return ResponseEntity.ok(
                orderItemService.updateOrderItem(id, dto)
        );
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteOrderItem(
            @PathVariable Long id) {

        orderItemService.deleteOrderItem(id);

        return ResponseEntity.ok(
                "Order Item Deleted Successfully"
        );
    }
}
