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

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private DealerRepository dealerRepository;
    public void addOrder(OrderRequestDTO dto) {

        Dealer dealer = dealerRepository.findById(dto.getDealerId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Dealer Not Found"));
        Order order = convertToEntity(dto, dealer);
        orderRepository.save(order);
    }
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
    public OrderResponseDTO getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order Not Found"));
        return convertToDTO(order);
    }
    public OrderResponseDTO updateOrder(
            Long id,
            OrderRequestDTO dto) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order Not Found"));
        order.setOrderDate(dto.getOrderDate());
        order.setStatus(dto.getStatus());
        Order updatedOrder =
                orderRepository.save(order);
        return convertToDTO(updatedOrder);
    }
    public String deleteOrder(Long id) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order Not Found"));

        orderRepository.delete(order);

        return "Order Deleted Successfully";
    }


    // GET ORDERS BY STATUS
    public List<OrderResponseDTO> getOrdersByStatus(
            OrderStatus status) {

        List<Order> orders =
                orderRepository.findByStatus(status);

        return orders.stream()
                .map(this::convertToDTO)
                .toList();
    }


    // UPDATE ONLY ORDER STATUS
    public OrderResponseDTO updateOrderStatus(
            Long id,
            OrderStatusRequestDTO dto) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order Not Found"));

        OrderStatus currentStatus = order.getStatus();
        OrderStatus newStatus = dto.getStatus();

        if (!isValidTransition(currentStatus, newStatus)) {
            throw new InvalidOrderStatusException(
                    "Cannot change order status from "
                            + currentStatus
                            + " to "
                            + newStatus
            );
        }

        order.setStatus(newStatus);

        Order updatedOrder = orderRepository.save(order);

        return convertToDTO(updatedOrder);
    }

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

    // DTO → ENTITY
    private Order convertToEntity(
            OrderRequestDTO dto,
            Dealer dealer) {

        Order order = new Order();

        order.setDealer(dealer);
        order.setOrderDate(dto.getOrderDate());
        order.setStatus(dto.getStatus());
        order.setTotalAmount(0.0);

        return order;
    }


    // ENTITY → DTO
    private OrderResponseDTO convertToDTO(
            Order order) {

        OrderResponseDTO dto =
                new OrderResponseDTO();

        dto.setId(order.getId());

        dto.setDealerName(
                order.getDealer().getDealerName()
        );

        dto.setOrderDate(
                order.getOrderDate()
        );

        dto.setTotalAmount(
                order.getTotalAmount()
        );

        dto.setStatus(order.getStatus());

        return dto;
    }
}