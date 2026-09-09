package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.ReturnResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Inventory;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Order;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderItem;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Product;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Return;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.ReturnStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.InvalidReturnStatusException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ProductNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ReturnQuantityExceededException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ReturnWindowExpiredException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.InventoryRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderItemRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.ProductRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.ReturnRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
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
    private DealerRepository dealerRepository;

    @Autowired
    private CreditService creditService;


    // =========================================================
    // CREATE RETURN REQUEST
    // =========================================================

    @Transactional
    public ReturnResponseDTO createReturn(ReturnRequestDTO dto) {

        if (dto == null) {
            throw new IllegalArgumentException(
                    "Return request cannot be null"
            );
        }

        if (dto.getQuantity() == null || dto.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Return quantity must be greater than zero"
            );
        }

        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order Not Found"
                        ));

        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product Not Found"
                        ));

        // Returns are allowed only for valid completed/confirmed orders
        if (order.getStatus() != OrderStatus.SUCCESS &&
                order.getStatus() != OrderStatus.CONFIRMED) {

            throw new InvalidReturnStatusException(
                    "Return can only be requested for a confirmed or successful order"
            );
        }

        // Validate return window before creating the request
        validateReturnWindow(order);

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

        // Validate requested quantity against
        // the quantity that has not already been returned
        validateReturnQuantity(
                orderItem,
                dto.getQuantity()
        );

        Return returnEntity = new Return();

        returnEntity.setOrder(order);
        returnEntity.setProduct(product);
        returnEntity.setQuantity(dto.getQuantity());
        returnEntity.setReason(dto.getReason());
        returnEntity.setStatus(ReturnStatus.REQUESTED);
        returnEntity.setReturnDate(LocalDateTime.now());

        Return savedReturn =
                returnRepository.save(returnEntity);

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

        Return returnEntity =
                returnRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Return Not Found"
                                ));

        return convertToDTO(returnEntity);
    }


    // =========================================================
    // GET RETURNS BY ORDER
    // =========================================================

    public List<ReturnResponseDTO> getReturnsByOrder(Long orderId) {

        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException(
                    "Order Not Found"
            );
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

        Return returnEntity =
                getReturnEntity(id);

        if (returnEntity.getStatus() != ReturnStatus.REQUESTED) {

            throw new InvalidReturnStatusException(
                    "Only a requested return can be approved"
            );
        }

        returnEntity.setStatus(
                ReturnStatus.APPROVED
        );

        Return updatedReturn =
                returnRepository.save(returnEntity);

        return convertToDTO(updatedReturn);
    }


    // =========================================================
    // REJECT RETURN
    // =========================================================

    @Transactional
    public ReturnResponseDTO rejectReturn(Long id) {

        Return returnEntity =
                getReturnEntity(id);

        if (returnEntity.getStatus() != ReturnStatus.REQUESTED) {

            throw new InvalidReturnStatusException(
                    "Only a requested return can be rejected"
            );
        }

        returnEntity.setStatus(
                ReturnStatus.REJECTED
        );

        Return updatedReturn =
                returnRepository.save(returnEntity);

        return convertToDTO(updatedReturn);
    }


    // =========================================================
    // COMPLETE RETURN
    // =========================================================

    @Transactional
    public ReturnResponseDTO completeReturn(Long id) {

        Return returnEntity =
                getReturnEntity(id);

        /*
         * This prevents:
         *
         * REQUESTED  -> COMPLETED
         * REJECTED   -> COMPLETED
         * COMPLETED  -> COMPLETED
         *
         * Only APPROVED -> COMPLETED is valid.
         */
        if (returnEntity.getStatus() != ReturnStatus.APPROVED) {

            throw new InvalidReturnStatusException(
                    "Only an approved return can be completed"
            );
        }

        Order order = returnEntity.getOrder();

        Product product = returnEntity.getProduct();

        Integer returnQuantity =
                returnEntity.getQuantity();

        if (order == null) {
            throw new ResourceNotFoundException(
                    "Return order not found"
            );
        }

        if (product == null) {
            throw new ProductNotFoundException(
                    "Return product not found"
            );
        }

        if (returnQuantity == null || returnQuantity <= 0) {

            throw new ReturnQuantityExceededException(
                    "Return quantity must be greater than zero"
            );
        }


        // -----------------------------------------------------
        // Find original order item
        // -----------------------------------------------------

        OrderItem orderItem =
                orderItemRepository
                        .findByOrderId(order.getId())
                        .stream()
                        .filter(item ->
                                item.getProduct() != null &&
                                        item.getProduct()
                                                .getId()
                                                .equals(product.getId()))
                        .findFirst()
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order item not found"
                                ));


        // -----------------------------------------------------
        // Revalidate return quantity
        // -----------------------------------------------------
        /*
         * This is an additional business-rule safeguard.
         *
         * It ensures the return being completed still does not
         * exceed the quantity originally ordered after considering
         * all other non-rejected returns.
         */
        validateReturnQuantityForCompletion(
                returnEntity,
                orderItem,
                returnQuantity
        );


        // -----------------------------------------------------
        // Lock inventory before changing stock
        // -----------------------------------------------------

        Inventory inventory =
                inventoryRepository
                        .findByProductIdForUpdate(
                                product.getId()
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Inventory Not Found"
                                ));

        int currentStock =
                inventory.getCurrentStock();

        int newStock =
                currentStock + returnQuantity;

        inventory.setCurrentStock(newStock);

        updateStockStatus(inventory);

        inventory.setLastUpdated(
                LocalDateTime.now()
        );

        inventoryRepository.save(inventory);


        // -----------------------------------------------------
        // Calculate refund amount
        // -----------------------------------------------------

        BigDecimal refundAmount =
                calculateRefundAmount(
                        orderItem,
                        returnQuantity
                );


        // -----------------------------------------------------
        // Adjust dealer outstanding amount
        // -----------------------------------------------------

        if (order.getDealer() != null) {

            /*
             * Lock the dealer row before changing the outstanding
             * amount. This protects against concurrent order,
             * payment, and return updates.
             */
            var lockedDealer =
                    order.getDealer();

            if (lockedDealer.getId() != null) {

                lockedDealer =
                        dealerRepository
                                .findByIdForUpdate(
                                        lockedDealer.getId()
                                )
                                .orElseThrow(() ->
                                        new ResourceNotFoundException(
                                                "Dealer Not Found"
                                        ));
            }

            creditService.decreaseOutstanding(
                    lockedDealer,
                    refundAmount
            );
        }


        // -----------------------------------------------------
        // Mark return completed
        // -----------------------------------------------------

        returnEntity.setStatus(
                ReturnStatus.COMPLETED
        );

        Return updatedReturn =
                returnRepository.save(returnEntity);

        return convertToDTO(updatedReturn);
    }


    // =========================================================
    // RETURN WINDOW VALIDATION
    // =========================================================

    private void validateReturnWindow(Order order) {

        LocalDate referenceDate =
                order.getOrderDate();

        if (referenceDate == null) {

            throw new ReturnWindowExpiredException(
                    "Order date is not available"
            );
        }

        long days =
                ChronoUnit.DAYS.between(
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


    // =========================================================
    // RETURN QUANTITY VALIDATION
    // =========================================================

    private void validateReturnQuantity(
            OrderItem orderItem,
            Integer requestedQuantity) {

        if (requestedQuantity == null ||
                requestedQuantity <= 0) {

            throw new ReturnQuantityExceededException(
                    "Return quantity must be greater than zero"
            );
        }

        Integer orderedQuantity =
                orderItem.getQuantity();

        if (orderedQuantity == null ||
                orderedQuantity <= 0) {

            throw new ReturnQuantityExceededException(
                    "Invalid ordered quantity"
            );
        }

        int alreadyReturnedQuantity =
                returnRepository
                        .findByOrderIdAndProductId(
                                orderItem.getOrder().getId(),
                                orderItem.getProduct().getId()
                        )
                        .stream()
                        /*
                         * REJECTED returns do not consume
                         * the available return quantity.
                         */
                        .filter(returnEntity ->
                                returnEntity.getStatus()
                                        != ReturnStatus.REJECTED)
                        .mapToInt(Return::getQuantity)
                        .sum();

        int availableReturnQuantity =
                orderedQuantity - alreadyReturnedQuantity;

        if (availableReturnQuantity <= 0) {

            throw new ReturnQuantityExceededException(
                    "No return quantity is available for this product"
            );
        }

        if (requestedQuantity >
                availableReturnQuantity) {

            throw new ReturnQuantityExceededException(
                    "Return quantity exceeds available return quantity. "
                            + "Available: "
                            + availableReturnQuantity
            );
        }
    }


    // =========================================================
    // RETURN QUANTITY VALIDATION DURING COMPLETION
    // =========================================================

    private void validateReturnQuantityForCompletion(
            Return currentReturn,
            OrderItem orderItem,
            Integer returnQuantity) {

        if (returnQuantity == null ||
                returnQuantity <= 0) {

            throw new ReturnQuantityExceededException(
                    "Return quantity must be greater than zero"
            );
        }

        Integer orderedQuantity =
                orderItem.getQuantity();

        if (orderedQuantity == null ||
                orderedQuantity <= 0) {

            throw new ReturnQuantityExceededException(
                    "Invalid ordered quantity"
            );
        }

        int otherReturnedQuantity =
                returnRepository
                        .findByOrderIdAndProductId(
                                orderItem.getOrder().getId(),
                                orderItem.getProduct().getId()
                        )
                        .stream()
                        /*
                         * Exclude the current return because its
                         * quantity is being validated separately.
                         */
                        .filter(existingReturn ->
                                existingReturn.getId() != null &&
                                        !existingReturn.getId()
                                                .equals(currentReturn.getId()))
                        .filter(existingReturn ->
                                existingReturn.getStatus()
                                        != ReturnStatus.REJECTED)
                        .mapToInt(Return::getQuantity)
                        .sum();

        int maximumAllowed =
                orderedQuantity - otherReturnedQuantity;

        if (returnQuantity > maximumAllowed) {

            throw new ReturnQuantityExceededException(
                    "Return quantity exceeds the remaining quantity "
                            + "available for return. Available: "
                            + maximumAllowed
            );
        }
    }


    // =========================================================
    // REFUND CALCULATION
    // =========================================================

    private BigDecimal calculateRefundAmount(
            OrderItem orderItem,
            Integer returnQuantity) {

        BigDecimal subtotal =
                orderItem.getSubtotal() != null
                        ? orderItem.getSubtotal()
                        : BigDecimal.ZERO;

        int orderedQuantity =
                orderItem.getQuantity();

        if (orderedQuantity <= 0 ||
                returnQuantity == null ||
                returnQuantity <= 0) {

            return BigDecimal.ZERO;
        }

        BigDecimal amountPerUnit =
                subtotal.divide(
                        BigDecimal.valueOf(orderedQuantity),
                        2,
                        RoundingMode.HALF_UP
                );

        return amountPerUnit
                .multiply(
                        BigDecimal.valueOf(returnQuantity)
                )
                .setScale(
                        2,
                        RoundingMode.HALF_UP
                );
    }


    // =========================================================
    // STOCK STATUS
    // =========================================================

    private void updateStockStatus(
            Inventory inventory) {

        int currentStock =
                inventory.getCurrentStock();

        int minimumStock =
                inventory.getMinimumStock();

        if (currentStock == 0) {

            inventory.setStockStatus(
                    "OUT_OF_STOCK"
            );

        } else if (currentStock <= minimumStock) {

            inventory.setStockStatus(
                    "LOW_STOCK"
            );

        } else {

            inventory.setStockStatus(
                    "IN_STOCK"
            );
        }
    }


    // =========================================================
    // FIND RETURN ENTITY
    // =========================================================

    private Return getReturnEntity(Long id) {

        return returnRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Return Not Found"
                        ));
    }
    // =========================================================
// DELETE RETURN
// ADMIN ONLY
// =========================================================

    @Transactional
    public String deleteReturn(Long id) {

        Return returnEntity = getReturnEntity(id);

        returnRepository.delete(returnEntity);

        return "Return deleted successfully";
    }


    // =========================================================
    // ENTITY -> DTO
    // =========================================================

    private ReturnResponseDTO convertToDTO(
            Return returnEntity) {

        ReturnResponseDTO dto =
                new ReturnResponseDTO();

        dto.setId(
                returnEntity.getId()
        );

        if (returnEntity.getOrder() != null) {

            dto.setOrderId(
                    returnEntity.getOrder().getId()
            );
        }

        if (returnEntity.getProduct() != null) {

            dto.setProductId(
                    returnEntity.getProduct().getId()
            );

            dto.setProductName(
                    returnEntity.getProduct()
                            .getProductName()
            );
        }

        dto.setQuantity(
                returnEntity.getQuantity()
        );

        dto.setReason(
                returnEntity.getReason()
        );

        dto.setStatus(
                returnEntity.getStatus()
        );

        dto.setReturnDate(
                returnEntity.getReturnDate()
        );

        return dto;
    }
}