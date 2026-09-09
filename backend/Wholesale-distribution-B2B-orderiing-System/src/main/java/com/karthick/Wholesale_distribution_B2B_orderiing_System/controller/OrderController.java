package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderStatusRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;


    // =========================================================
    // ADD ORDER
    // =========================================================

    /*
     * ADMIN, SALESPERSON and DEALER
     * can create orders.
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public ResponseEntity<String> addOrder(
            @Valid @RequestBody OrderRequestDTO dto) {

        orderService.addOrder(dto);

        return ResponseEntity.ok(
                "Order Added Successfully"
        );
    }


    // =========================================================
    // GET ALL ORDERS
    // =========================================================

    /*
     * All three roles can see all orders.
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public Page<OrderResponseDTO> getAllOrders(
            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size,

            @RequestParam(defaultValue = "id")
            String sortBy,

            @RequestParam(defaultValue = "asc")
            String direction) {

        return orderService.getAllOrders(
                page,
                size,
                sortBy,
                direction
        );
    }


    // =========================================================
    // GET ORDER BY ID
    // =========================================================

    /*
     * All three roles can view an order.
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public OrderResponseDTO getOrderById(
            @PathVariable Long id) {

        return orderService.getOrderById(id);
    }


    // =========================================================
    // UPDATE ORDER
    // =========================================================

    /*
     * ADMIN + SALESPERSON:
     * can update order date/status.
     *
     * DEALER:
     * can update their own order from the frontend,
     * but backend ownership must also be validated.
     *
     * IMPORTANT:
     * We will additionally protect status changes
     * inside OrderService.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public ResponseEntity<OrderResponseDTO> updateOrder(
            @PathVariable Long id,
            @Valid @RequestBody OrderRequestDTO dto) {

        return ResponseEntity.ok(
                orderService.updateOrder(id, dto)
        );
    }


    // =========================================================
    // DELETE ORDER
    // =========================================================

    /*
     * All roles may reach the endpoint,
     * but OrderService should enforce ownership
     * for DEALER.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public String deleteById(
            @PathVariable Long id) {

        return orderService.deleteOrder(id);
    }


    // =========================================================
    // GET ORDERS BY STATUS
    // =========================================================

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON', 'DEALER')")
    public List<OrderResponseDTO> getOrdersByStatus(
            @PathVariable OrderStatus status) {

        return orderService.getOrdersByStatus(
                status
        );
    }


    // =========================================================
    // UPDATE ORDER STATUS
    // =========================================================

    /*
     * VERY IMPORTANT:
     *
     * ONLY ADMIN and SALESPERSON can change
     * order status.
     *
     * DEALER receives HTTP 403 Forbidden.
     */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<OrderResponseDTO> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequestDTO dto) {

        return ResponseEntity.ok(
                orderService.updateOrderStatus(
                        id,
                        dto
                )
        );
    }
}