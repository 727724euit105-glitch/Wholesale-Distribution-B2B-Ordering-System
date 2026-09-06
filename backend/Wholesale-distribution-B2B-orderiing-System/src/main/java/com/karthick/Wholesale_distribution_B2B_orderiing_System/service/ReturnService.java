package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.*;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.*;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.*;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ReturnService {

    /*
     * Current business rule:
     * Returns are allowed within 30 days.
     *
     * Change this value if your SRS specifies
     * a different return window.
     */
    private static final long RETURN_WINDOW_DAYS = 30;

    @Autowired
    private ReturnRepository returnRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private CreditService creditService;


    // =========================================================
    // CREATE RETURN REQUEST
    // =========================================================

    @Transactional
    public ReturnResponseDTO createReturn(ReturnRequestDTO dto) {

        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order Not Found"));

        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() ->
                        new ProductNotFoundException("Product Not Found"));

        if (order.getStatus() != OrderStatus.SUCCESS &&
                order.getStatus() != OrderStatus.CONFIRMED) {

            throw new InvalidReturnStatusException(
                    "Return can only be requested for a confirmed or successful order"
            );
        }

        // Find the original order item
        OrderItem orderItem = orderItemRepository
                .findByOrderId(order.getId())
                .stream()
                .filter(item ->
                        item.getProduct() != null &&
                                item.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product was not found in this order"
                        ));

        // Validate return window
        validateReturnWindow(order);

        // Validate return quantity
        validateReturnQuantity(orderItem, dto.getQuantity());

        Return returnEntity = new Return();

        returnEntity.setOrder(order);
        returnEntity.setProduct(product);
        returnEntity.setQuantity(dto.getQuantity());
        returnEntity.setReason(dto.getReason());
        returnEntity.setStatus(ReturnStatus.REQUESTED);
        returnEntity.setReturnDate(LocalDateTime.now());

        Return savedReturn = returnRepository.save(returnEntity);

        return convertToDTO(savedReturn);
    }


    // =========================================================
    // GET ALL RETURNS
    // =========================================================

    public List<ReturnResponseDTO> getAllReturns() {

        return returnRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    // =========================================================
    // GET RETURN BY ID
    // =========================================================

    public ReturnResponseDTO getReturnById(Long id) {

        Return returnEntity = returnRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Return Not Found"));

        return convertToDTO(returnEntity);
    }


    // =========================================================
    // GET RETURNS BY ORDER
    // =========================================================

    public List<ReturnResponseDTO> getReturnsByOrder(Long orderId) {

        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order Not Found");
        }

        return returnRepository.findByOrderId(orderId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    // =========================================================
    // APPROVE RETURN
    // =========================================================

    @Transactional
    public ReturnResponseDTO approveReturn(Long id) {

        Return returnEntity = getReturnEntity(id);

        if (returnEntity.getStatus() != ReturnStatus.REQUESTED) {

            throw new InvalidReturnStatusException(
                    "Only a requested return can be approved"
            );
        }

        returnEntity.setStatus(ReturnStatus.APPROVED);

        Return updatedReturn = returnRepository.save(returnEntity);

        return convertToDTO(updatedReturn);
    }


    // =========================================================
    // REJECT RETURN
    // =========================================================

    @Transactional
    public ReturnResponseDTO rejectReturn(Long id) {

        Return returnEntity = getReturnEntity(id);

        if (returnEntity.getStatus() != ReturnStatus.REQUESTED) {

            throw new InvalidReturnStatusException(
                    "Only a requested return can be rejected"
            );
        }

        returnEntity.setStatus(ReturnStatus.REJECTED);

        Return updatedReturn = returnRepository.save(returnEntity);

        return convertToDTO(updatedReturn);
    }


    // =========================================================
    // COMPLETE RETURN
    // =========================================================

    @Transactional
    public ReturnResponseDTO completeReturn(Long id) {

        Return returnEntity = getReturnEntity(id);

        if (returnEntity.getStatus() != ReturnStatus.APPROVED) {

            throw new InvalidReturnStatusException(
                    "Only an approved return can be completed"
            );
        }

        Order order = returnEntity.getOrder();

        Product product = returnEntity.getProduct();

        Integer returnQuantity = returnEntity.getQuantity();


        // -----------------------------------------------------
        // Find original order item
        // -----------------------------------------------------

        OrderItem orderItem = orderItemRepository
                .findByOrderId(order.getId())
                .stream()
                .filter(item ->
                        item.getProduct() != null &&
                                item.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order item not found"
                        ));


        // -----------------------------------------------------
        // Restore stock
        // -----------------------------------------------------

        Inventory inventory = inventoryRepository
                .findByProductId(product.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Inventory Not Found"
                        ));

        int newStock =
                inventory.getCurrentStock() + returnQuantity;

        inventory.setCurrentStock(newStock);

        updateStockStatus(inventory);

        inventory.setLastUpdated(LocalDateTime.now());

        inventoryRepository.save(inventory);


        // -----------------------------------------------------
        // Calculate refund amount
        // -----------------------------------------------------

        double refundAmount = calculateRefundAmount(
                orderItem,
                returnQuantity
        );


        // -----------------------------------------------------
        // Reduce dealer outstanding amount
        // -----------------------------------------------------

        if (order.getDealer() != null) {

            creditService.decreaseOutstanding(
                    order.getDealer(),
                    refundAmount
            );
        }


        // -----------------------------------------------------
        // Mark return completed
        // -----------------------------------------------------

        returnEntity.setStatus(ReturnStatus.COMPLETED);

        Return updatedReturn = returnRepository.save(returnEntity);

        return convertToDTO(updatedReturn);
    }


    // =========================================================
    // RETURN WINDOW VALIDATION
    // =========================================================
    private void validateReturnWindow(Order order) {

        LocalDate referenceDate = order.getOrderDate();

        if (referenceDate == null) {
            throw new ReturnWindowExpiredException(
                    "Order date is not available"
            );
        }

        long days = ChronoUnit.DAYS.between(
                referenceDate,
                LocalDate.now()
        );

        if (days > RETURN_WINDOW_DAYS) {
            throw new ReturnWindowExpiredException(
                    "Return window has expired. Returns are allowed only within "
                            + RETURN_WINDOW_DAYS + " days"
            );
        }

        if (days < 0) {
            throw new ReturnWindowExpiredException(
                    "Invalid order date"
            );
        }
    }

    private void validateReturnQuantity(
            OrderItem orderItem,
            Integer requestedQuantity) {

        int orderedQuantity = orderItem.getQuantity();

        int alreadyReturnedQuantity =
                returnRepository
                        .findByOrderIdAndProductId(
                                orderItem.getOrder().getId(),
                                orderItem.getProduct().getId()
                        )
                        .stream()
                        .filter(returnEntity ->
                                returnEntity.getStatus() != ReturnStatus.REJECTED)
                        .mapToInt(Return::getQuantity)
                        .sum();

        int availableReturnQuantity =
                orderedQuantity - alreadyReturnedQuantity;

        if (requestedQuantity > availableReturnQuantity) {

            throw new ReturnQuantityExceededException(
                    "Return quantity exceeds available return quantity. "
                            + "Available: "
                            + availableReturnQuantity
            );
        }
    }


    // =========================================================
    // REFUND CALCULATION
    // =========================================================

    private double calculateRefundAmount(
            OrderItem orderItem,
            Integer returnQuantity) {

        double subtotal =
                orderItem.getSubtotal() != null
                        ? orderItem.getSubtotal()
                        : 0.0;

        int orderedQuantity = orderItem.getQuantity();

        if (orderedQuantity <= 0) {
            return 0.0;
        }

        double amountPerUnit =
                subtotal / orderedQuantity;

        return amountPerUnit * returnQuantity;
    }


    // =========================================================
    // STOCK STATUS
    // =========================================================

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


    // =========================================================
    // FIND RETURN ENTITY
    // =========================================================

    private Return getReturnEntity(Long id) {

        return returnRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Return Not Found"));
    }


    // =========================================================
    // ENTITY -> DTO
    // =========================================================

    private ReturnResponseDTO convertToDTO(Return returnEntity) {

        ReturnResponseDTO dto = new ReturnResponseDTO();

        dto.setId(returnEntity.getId());

        if (returnEntity.getOrder() != null) {
            dto.setOrderId(returnEntity.getOrder().getId());
        }

        if (returnEntity.getProduct() != null) {

            dto.setProductId(
                    returnEntity.getProduct().getId()
            );

            dto.setProductName(
                    returnEntity.getProduct().getProductName()
            );
        }

        dto.setQuantity(returnEntity.getQuantity());

        dto.setReason(returnEntity.getReason());

        dto.setStatus(returnEntity.getStatus());

        dto.setReturnDate(returnEntity.getReturnDate());

        return dto;
    }
}