package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderStatusRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;
    @PostMapping
    public ResponseEntity<String> addOrder(
            @Valid @RequestBody OrderRequestDTO dto) {

        orderService.addOrder(dto);

        return ResponseEntity.ok("Order Added Successfully");
    }
    @GetMapping
    public Page<OrderResponseDTO> getAllOrders(@RequestParam(defaultValue = "0") int page,@RequestParam(defaultValue = "10") int size,@RequestParam(defaultValue = "id")String sortBy,@RequestParam(defaultValue = "asc") String direction){
        return orderService.getAllOrders(page,size,sortBy,direction);
    }
    @GetMapping("/{id}")
    public OrderResponseDTO getOrderById(@PathVariable Long id){
        return orderService.getOrderById(id);
    }
    @PutMapping("/{id}")
    public ResponseEntity<OrderResponseDTO> updateOrder(
            @PathVariable Long id,
            @Valid @RequestBody OrderRequestDTO dto) {

        return ResponseEntity.ok(
                orderService.updateOrder(id, dto)
        );
    }
    @DeleteMapping("/{id}")
    public String deleteById(@PathVariable Long id){
        return orderService.deleteOrder(id);
    }
    @GetMapping("/status/{status}")
    public List<OrderResponseDTO> getOrdersByStatus(
            @PathVariable OrderStatus status) {

        return orderService.getOrdersByStatus(status);
    }
    @PutMapping("/{id}/status")
    public ResponseEntity<OrderResponseDTO> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequestDTO dto) {

        return ResponseEntity.ok(
                orderService.updateOrderStatus(id, dto)
        );
    }
}
