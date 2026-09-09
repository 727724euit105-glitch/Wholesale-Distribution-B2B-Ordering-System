package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderStatusRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Order;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.InvalidOrderStatusException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderRepository;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private DealerRepository dealerRepository;


    // =========================================================
    // ADD ORDER
    // =========================================================

    @Transactional
    public void addOrder(OrderRequestDTO dto) {

        Dealer dealer = dealerRepository.findById(dto.getDealerId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Dealer Not Found"));

        Order order = convertToEntity(dto, dealer);

        orderRepository.save(order);
    }


    // =========================================================
    // GET ALL ORDERS
    // =========================================================

    public Page<OrderResponseDTO> getAllOrders(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort;

        if (direction.equalsIgnoreCase("desc")) {
            sort = Sort.by(sortBy).descending();
        } else {
            sort = Sort.by(sortBy).ascending();
        }

        Pageable pageable =
                PageRequest.of(page, size, sort);

        Page<Order> orders =
                orderRepository.findAll(pageable);

        return orders.map(this::convertToDTO);
    }


    // =========================================================
    // GET ORDER BY ID
    // =========================================================

    public OrderResponseDTO getOrderById(Long id) {

        // Normal read - NO pessimistic lock
        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order Not Found"));

        return convertToDTO(order);
    }


    // =========================================================
    // UPDATE ORDER
    // =========================================================

    // =========================================================
// UPDATE ORDER
// =========================================================

    @Transactional
    public OrderResponseDTO updateOrder(
            Long id,
            OrderRequestDTO dto) {

        // Write operation - use pessimistic lock
        Order order = orderRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order Not Found"));

        /*
         * =====================================================
         * DEALER OWNERSHIP CHECK
         * =====================================================
         *
         * A dealer can edit only their own order.
         *
         * ADMIN and SALESPERSON are not restricted
         * by dealer ownership.
         */
        org.springframework.security.core.Authentication authentication =
                org.springframework.security.core.context.SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String role =
                authentication.getAuthorities()
                        .stream()
                        .map(authority ->
                                authority.getAuthority())
                        .filter(authority ->
                                authority.startsWith("ROLE_"))
                        .map(authority ->
                                authority.substring(5))
                        .findFirst()
                        .orElse("");

        /*
         * =====================================================
         * DEALER CANNOT CHANGE STATUS
         * =====================================================
         */
        if ("DEALER".equals(role)) {

            /*
             * A dealer may update only the order date.
             *
             * Therefore reject any attempt to change
             * the existing status.
             */
            if (dto.getStatus() != order.getStatus()) {

                throw new org.springframework.security.access.AccessDeniedException(
                        "Dealers are not allowed to change order status"
                );
            }

            /*
             * Dealer can update only their own order.
             *
             * Compare the dealerId from the request with
             * the dealer attached to the existing order.
             */
            if (order.getDealer() == null ||
                    !order.getDealer()
                            .getId()
                            .equals(dto.getDealerId())) {

                throw new org.springframework.security.access.AccessDeniedException(
                        "Dealers can only edit their own orders"
                );
            }
        }

        /*
         * =====================================================
         * UPDATE
         * =====================================================
         */
        order.setOrderDate(
                dto.getOrderDate()
        );

        /*
         * Status is intentionally kept as the existing
         * status here.
         *
         * Status changes must go through:
         *
         * PUT /orders/{id}/status
         *
         * which is protected for ADMIN + SALESPERSON only.
         */
        order.setStatus(
                order.getStatus()
        );

        Order updatedOrder =
                orderRepository.save(order);

        return convertToDTO(updatedOrder);
    }

    // =========================================================
    // DELETE ORDER
    // =========================================================

    @Transactional
    public String deleteOrder(Long id) {

        // Write operation - use pessimistic lock
        Order order = orderRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order Not Found"));

        orderRepository.delete(order);

        return "Order Deleted Successfully";
    }


    // =========================================================
    // GET ORDERS BY STATUS
    // =========================================================

    public List<OrderResponseDTO> getOrdersByStatus(
            OrderStatus status) {

        List<Order> orders =
                orderRepository.findByStatus(status);

        return orders.stream()
                .map(this::convertToDTO)
                .toList();
    }


    // =========================================================
    // UPDATE ONLY ORDER STATUS
    // =========================================================

    @Transactional
    public OrderResponseDTO updateOrderStatus(
            Long id,
            OrderStatusRequestDTO dto) {

        // Write operation - use pessimistic lock
        Order order = orderRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order Not Found"));

        OrderStatus currentStatus =
                order.getStatus();

        OrderStatus newStatus =
                dto.getStatus();

        if (!isValidTransition(
                currentStatus,
                newStatus)) {

            throw new InvalidOrderStatusException(
                    "Cannot change order status from "
                            + currentStatus
                            + " to "
                            + newStatus
            );
        }

        order.setStatus(newStatus);

        Order updatedOrder =
                orderRepository.save(order);

        return convertToDTO(updatedOrder);
    }


    // =========================================================
    // VALIDATE ORDER STATUS TRANSITION
    // =========================================================

    private boolean isValidTransition(
            OrderStatus currentStatus,
            OrderStatus newStatus) {

        if (currentStatus == OrderStatus.PENDING &&
                (newStatus == OrderStatus.CONFIRMED ||
                        newStatus == OrderStatus.CANCELLED)) {

            return true;
        }

        if (currentStatus == OrderStatus.CONFIRMED &&
                (newStatus == OrderStatus.SUCCESS ||
                        newStatus == OrderStatus.CANCELLED)) {

            return true;
        }

        return false;
    }


    // =========================================================
    // DTO → ENTITY
    // =========================================================

    private Order convertToEntity(
            OrderRequestDTO dto,
            Dealer dealer) {

        Order order = new Order();

        order.setDealer(dealer);
        order.setOrderDate(dto.getOrderDate());
        order.setStatus(dto.getStatus());

        // BigDecimal instead of Double
        order.setTotalAmount(BigDecimal.ZERO);

        return order;
    }


    // =========================================================
    // ENTITY → DTO
    // =========================================================

    private OrderResponseDTO convertToDTO(
            Order order) {

        OrderResponseDTO dto =
                new OrderResponseDTO();

        dto.setId(order.getId());

        if (order.getDealer() != null) {

            // Added dealer ID so frontend can identify
            // the dealer associated with this order.
            dto.setDealerId(
                    order.getDealer().getId()
            );

            dto.setDealerName(
                    order.getDealer()
                            .getDealerName()
            );
        }

        dto.setOrderDate(
                order.getOrderDate()
        );

        dto.setTotalAmount(
                order.getTotalAmount()
        );

        dto.setStatus(
                order.getStatus()
        );

        return dto;
    }
}