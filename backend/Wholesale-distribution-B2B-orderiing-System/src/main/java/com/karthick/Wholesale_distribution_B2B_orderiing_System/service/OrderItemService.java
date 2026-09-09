package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderItemRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.OrderItemResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Inventory;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Order;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderItem;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Product;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.InsufficientStockException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ProductNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.InventoryRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderItemRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.ProductRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderItemService {

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private DealerRepository dealerRepository;

    @Autowired
    private CreditService creditService;

    @Autowired
    private SchemeService schemeService;


    // =========================================================
    // ADD ORDER ITEM
    // =========================================================

    @Transactional
    public OrderItemResponseDTO addOrderItem(OrderItemRequestDTO dto) {

        // =========================================================
        // 1. LOCK ORDER
        // =========================================================

        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order Not Found"));


        // =========================================================
        // 2. GET PRODUCT
        // =========================================================

        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product Not Found"));


        // =========================================================
        // 3. GET AND LOCK DEALER
        // =========================================================

        Dealer dealer = order.getDealer();

        if (dealer == null) {
            throw new ResourceNotFoundException(
                    "Dealer Not Found");
        }

        Dealer lockedDealer = dealerRepository
                .findById(dealer.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Dealer Not Found"));


        // =========================================================
        // 4. LOCK INVENTORY
        // =========================================================

        Inventory inventory = inventoryRepository
                .findByProductIdForUpdate(dto.getProductId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Inventory Not Found"));


        // =========================================================
        // 5. VALIDATE QUANTITY
        // =========================================================

        if (dto.getQuantity() == null
                || dto.getQuantity() <= 0) {

            throw new IllegalArgumentException(
                    "Quantity must be greater than 0");
        }


        // =========================================================
        // 6. VALIDATE STOCK
        // =========================================================

        if (inventory.getCurrentStock()
                < dto.getQuantity()) {

            throw new InsufficientStockException(
                    "Insufficient stock. Available stock: "
                            + inventory.getCurrentStock()
            );
        }


        // =========================================================
        // 7. CALCULATE PRICE
        // =========================================================

        BigDecimal unitPrice = product.getPrice();

        if (unitPrice == null) {
            unitPrice = BigDecimal.ZERO;
        }

        BigDecimal grossSubtotal =
                unitPrice.multiply(
                        BigDecimal.valueOf(dto.getQuantity())
                ).setScale(
                        2,
                        RoundingMode.HALF_UP
                );


        // =========================================================
        // 8. CALCULATE DISCOUNT
        // =========================================================

        BigDecimal discountAmount =
                schemeService.calculateDiscount(
                        product,
                        dto.getQuantity(),
                        grossSubtotal
                );

        if (discountAmount == null) {
            discountAmount = BigDecimal.ZERO;
        }


        // =========================================================
        // 9. CALCULATE SUBTOTAL
        // =========================================================

        BigDecimal subtotal =
                grossSubtotal
                        .subtract(discountAmount)
                        .setScale(
                                2,
                                RoundingMode.HALF_UP
                        );


        // =========================================================
        // 10. VALIDATE CREDIT
        // =========================================================

        creditService.validateCredit(
                lockedDealer,
                subtotal
        );


        // =========================================================
        // 11. CREATE ORDER ITEM
        // =========================================================

        OrderItem orderItem = new OrderItem();

        orderItem.setOrder(order);
        orderItem.setProduct(product);
        orderItem.setQuantity(dto.getQuantity());
        orderItem.setUnitPrice(unitPrice);
        orderItem.setGrossSubtotal(grossSubtotal);
        orderItem.setDiscountAmount(discountAmount);
        orderItem.setSubtotal(subtotal);


        // =========================================================
        // 12. UPDATE INVENTORY
        // =========================================================

        int remainingStock =
                inventory.getCurrentStock()
                        - dto.getQuantity();

        inventory.setCurrentStock(
                remainingStock
        );

        updateStockStatus(inventory);

        inventory.setLastUpdated(
                LocalDateTime.now()
        );

        inventoryRepository.save(inventory);
        OrderItem savedOrderItem =
                orderItemRepository.save(orderItem);
        schemeService.consumeBudget(
                product,
                discountAmount
        );

        recalculateOrderTotal(order);
        creditService.increaseOutstanding(
                lockedDealer,
                subtotal
        );

        dealerRepository.save(lockedDealer);


        // =========================================================
        // 17. RETURN RESPONSE
        // =========================================================

        return convertToDTO(savedOrderItem);
    }
    public List<OrderItemResponseDTO> getItemsByOrder(Long orderId) {

        List<OrderItem> orderItems =
                orderItemRepository.findByOrderId(orderId);

        List<OrderItemResponseDTO> response =
                new ArrayList<>();

        for (OrderItem orderItem : orderItems) {
            response.add(convertToDTO(orderItem));
        }

        return response;
    }
    public List<OrderItemResponseDTO> getAllOrderItems() {

        List<OrderItem> orderItems =
                orderItemRepository.findAll();

        List<OrderItemResponseDTO> response =
                new ArrayList<>();

        for (OrderItem orderItem : orderItems) {
            response.add(convertToDTO(orderItem));
        }

        return response;
    }


    // =========================================================
    // GET ORDER ITEM BY ID
    // =========================================================

    public OrderItemResponseDTO getOrderItemById(Long id) {

        OrderItem orderItem =
                orderItemRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Item Not Found"
                                ));

        return convertToDTO(orderItem);
    }


    // =========================================================
    // UPDATE ORDER ITEM
    // =========================================================

    @Transactional
    public OrderItemResponseDTO updateOrderItem(
            Long id,
            OrderItemRequestDTO dto) {

        // =====================================================
        // 1. GET ORDER ID FROM REQUEST
        // =====================================================

        if (dto.getOrderId() == null) {
            throw new IllegalArgumentException(
                    "Order ID is required");
        }


        // =====================================================
        // 2. LOCK ORDER FIRST
        // =====================================================

        Order order =
                orderRepository.findById(dto.getOrderId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Not Found"));


        // =====================================================
        // 3. LOCK DEALER SECOND
        // =====================================================

        Dealer dealer = order.getDealer();

        if (dealer == null) {
            throw new ResourceNotFoundException(
                    "Dealer Not Found");
        }

        Dealer lockedDealer =
                dealerRepository.findById(dealer.getId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Dealer Not Found"));


        // =====================================================
        // 4. LOCK ORDER ITEM THIRD
        // =====================================================

        OrderItem orderItem =
                orderItemRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Item Not Found"));


        // =====================================================
        // 5. VERIFY ORDER ITEM BELONGS TO ORDER
        // =====================================================

        Order itemOrder = orderItem.getOrder();

        if (itemOrder == null) {
            throw new ResourceNotFoundException(
                    "Order Not Found");
        }

        if (!itemOrder.getId().equals(order.getId())) {
            throw new IllegalArgumentException(
                    "Order Item cannot be moved to another order");
        }


        // =====================================================
        // 6. VALIDATE QUANTITY
        // =====================================================

        if (dto.getQuantity() == null
                || dto.getQuantity() <= 0) {

            throw new IllegalArgumentException(
                    "Quantity must be greater than 0");
        }


        // =====================================================
        // 7. GET OLD PRODUCT
        // =====================================================

        Product oldProduct = orderItem.getProduct();

        if (oldProduct == null) {
            throw new ProductNotFoundException(
                    "Old Product Not Found");
        }


        // =====================================================
        // 8. GET NEW PRODUCT
        // =====================================================

        Product newProduct =
                productRepository.findById(dto.getProductId())
                        .orElseThrow(() ->
                                new ProductNotFoundException(
                                        "Product Not Found"));


        // =====================================================
        // 9. EXISTING VALUES
        // =====================================================

        int oldQuantity =
                orderItem.getQuantity();

        BigDecimal oldSubtotal =
                orderItem.getSubtotal();

        if (oldSubtotal == null) {
            oldSubtotal = BigDecimal.ZERO;
        }

        BigDecimal oldDiscount =
                orderItem.getDiscountAmount();

        if (oldDiscount == null) {
            oldDiscount = BigDecimal.ZERO;
        }


        // =====================================================
        // 10. NEW PRICE
        // =====================================================

        BigDecimal newUnitPrice =
                newProduct.getPrice();

        if (newUnitPrice == null) {
            newUnitPrice = BigDecimal.ZERO;
        }

        BigDecimal newGrossSubtotal =
                newUnitPrice.multiply(
                        BigDecimal.valueOf(dto.getQuantity())
                ).setScale(
                        2,
                        RoundingMode.HALF_UP
                );


        // =====================================================
        // 11. NEW DISCOUNT
        // =====================================================

        BigDecimal newDiscountAmount =
                schemeService.calculateDiscount(
                        newProduct,
                        dto.getQuantity(),
                        newGrossSubtotal);

        if (newDiscountAmount == null) {
            newDiscountAmount = BigDecimal.ZERO;
        }


        // =====================================================
        // 12. NEW SUBTOTAL
        // =====================================================

        BigDecimal newSubtotal =
                newGrossSubtotal
                        .subtract(newDiscountAmount)
                        .setScale(
                                2,
                                RoundingMode.HALF_UP
                        );


        // =====================================================
        // 13. CREDIT DIFFERENCE
        // =====================================================

        BigDecimal creditDifference =
                newSubtotal.subtract(oldSubtotal);


        // =====================================================
        // 14. VALIDATE ADDITIONAL CREDIT
        // =====================================================

        if (creditDifference.compareTo(BigDecimal.ZERO) > 0) {

            creditService.validateCredit(
                    lockedDealer,
                    creditDifference);
        }


        // =====================================================
        // 15. STOCK HANDLING
        // =====================================================

        if (oldProduct.getId()
                .equals(newProduct.getId())) {

            Inventory inventory =
                    inventoryRepository
                            .findByProductIdForUpdate(
                                    oldProduct.getId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Inventory Not Found"));

            // Restore old quantity
            inventory.setCurrentStock(
                    inventory.getCurrentStock()
                            + oldQuantity);

            // Check new quantity
            if (inventory.getCurrentStock()
                    < dto.getQuantity()) {

                throw new InsufficientStockException(
                        "Insufficient stock. Available stock: "
                                + inventory.getCurrentStock());
            }

            // Deduct new quantity
            inventory.setCurrentStock(
                    inventory.getCurrentStock()
                            - dto.getQuantity());

            updateStockStatus(inventory);

            inventory.setLastUpdated(
                    LocalDateTime.now());

            inventoryRepository.save(inventory);

        } else {

            // =================================================
            // LOCK OLD PRODUCT INVENTORY
            // =================================================

            Inventory oldInventory =
                    inventoryRepository
                            .findByProductIdForUpdate(
                                    oldProduct.getId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Old Product Inventory Not Found"));

            // Restore old product stock
            oldInventory.setCurrentStock(
                    oldInventory.getCurrentStock()
                            + oldQuantity);

            updateStockStatus(oldInventory);

            oldInventory.setLastUpdated(
                    LocalDateTime.now());

            inventoryRepository.save(oldInventory);


            // =================================================
            // LOCK NEW PRODUCT INVENTORY
            // =================================================

            Inventory newInventory =
                    inventoryRepository
                            .findByProductIdForUpdate(
                                    newProduct.getId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "New Product Inventory Not Found"));

            if (newInventory.getCurrentStock()
                    < dto.getQuantity()) {

                throw new InsufficientStockException(
                        "Insufficient stock for new product. Available stock: "
                                + newInventory.getCurrentStock());
            }

            newInventory.setCurrentStock(
                    newInventory.getCurrentStock()
                            - dto.getQuantity());

            updateStockStatus(newInventory);

            newInventory.setLastUpdated(
                    LocalDateTime.now());

            inventoryRepository.save(newInventory);
        }


        // =====================================================
        // 16. SCHEME BUDGET
        // =====================================================

        schemeService.restoreBudget(
                oldProduct,
                oldDiscount);

        schemeService.consumeBudget(
                newProduct,
                newDiscountAmount);


        // =====================================================
        // 17. DEALER CREDIT
        // =====================================================

        if (creditDifference.compareTo(BigDecimal.ZERO) > 0) {

            creditService.increaseOutstanding(
                    lockedDealer,
                    creditDifference);

        } else if (creditDifference.compareTo(BigDecimal.ZERO) < 0) {

            creditService.decreaseOutstanding(
                    lockedDealer,
                    creditDifference.abs());
        }

        dealerRepository.save(lockedDealer);


        // =====================================================
        // 18. UPDATE ORDER ITEM
        // =====================================================

        orderItem.setProduct(newProduct);
        orderItem.setQuantity(dto.getQuantity());
        orderItem.setUnitPrice(newUnitPrice);
        orderItem.setGrossSubtotal(newGrossSubtotal);
        orderItem.setDiscountAmount(newDiscountAmount);
        orderItem.setSubtotal(newSubtotal);

        OrderItem updatedOrderItem =
                orderItemRepository.save(orderItem);


        // =====================================================
        // 19. RECALCULATE ORDER TOTAL
        // =====================================================

        recalculateOrderTotal(order);

        return convertToDTO(updatedOrderItem);
    }

    @Transactional
    public void deleteOrderItem(Long id) {

        // =====================================================
        // 1. READ ORDER ITEM TO DISCOVER ORDER ID
        //    This is only a normal read.
        // =====================================================

        OrderItem initialOrderItem =
                orderItemRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Item Not Found"));

        Order initialOrder = initialOrderItem.getOrder();

        if (initialOrder == null) {
            throw new ResourceNotFoundException(
                    "Order Not Found");
        }


        // =====================================================
        // 2. LOCK ORDER FIRST
        // =====================================================

        Order order =
                orderRepository.findById(initialOrder.getId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Not Found"));


        // =====================================================
        // 3. LOCK DEALER SECOND
        // =====================================================

        Dealer dealer = order.getDealer();

        if (dealer == null) {
            throw new ResourceNotFoundException(
                    "Dealer Not Found");
        }

        Dealer lockedDealer =
                dealerRepository.findById(dealer.getId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Dealer Not Found"));


        // =====================================================
        // 4. LOCK ORDER ITEM THIRD
        // =====================================================

        OrderItem orderItem =
                orderItemRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Item Not Found"));


        // =====================================================
        // 5. VERIFY ORDER ITEM STILL BELONGS TO ORDER
        // =====================================================

        Order itemOrder = orderItem.getOrder();

        if (itemOrder == null) {
            throw new ResourceNotFoundException(
                    "Order Not Found");
        }

        if (!itemOrder.getId().equals(order.getId())) {
            throw new IllegalArgumentException(
                    "Order Item does not belong to the specified order");
        }


        // =====================================================
        // 6. GET PRODUCT
        // =====================================================

        Product product = orderItem.getProduct();

        if (product == null) {
            throw new ProductNotFoundException(
                    "Product Not Found");
        }


        // =====================================================
        // 7. LOCK INVENTORY FOURTH
        // =====================================================

        Inventory inventory =
                inventoryRepository
                        .findByProductIdForUpdate(product.getId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Inventory Not Found"));


        // =====================================================
        // 8. RESTORE STOCK
        // =====================================================

        inventory.setCurrentStock(
                inventory.getCurrentStock()
                        + orderItem.getQuantity());

        updateStockStatus(inventory);

        inventory.setLastUpdated(
                LocalDateTime.now());

        inventoryRepository.save(inventory);


        // =====================================================
        // 9. GET SUBTOTAL
        // =====================================================

        BigDecimal subtotal =
                orderItem.getSubtotal();

        if (subtotal == null) {
            subtotal = BigDecimal.ZERO;
        }


        // =====================================================
        // 10. DECREASE DEALER OUTSTANDING
        // =====================================================

        creditService.decreaseOutstanding(
                lockedDealer,
                subtotal);


        // =====================================================
        // 11. RESTORE SCHEME BUDGET
        // =====================================================

        BigDecimal discountAmount =
                orderItem.getDiscountAmount();

        if (discountAmount == null) {
            discountAmount = BigDecimal.ZERO;
        }

        schemeService.restoreBudget(
                product,
                discountAmount);


        // =====================================================
        // 12. SAVE DEALER
        // =====================================================

        dealerRepository.save(lockedDealer);


        // =====================================================
        // 13. DELETE ORDER ITEM
        // =====================================================

        orderItemRepository.delete(orderItem);


        // =====================================================
        // 14. RECALCULATE ORDER TOTAL
        // =====================================================

        recalculateOrderTotal(order);
    }

    private void recalculateOrderTotal(Order order) {

        List<OrderItem> items =
                orderItemRepository
                        .findByOrderId(order.getId());

        BigDecimal total = items.stream()
                .map(item -> {

                    BigDecimal subtotal =
                            item.getSubtotal();

                    return subtotal != null
                            ? subtotal
                            : BigDecimal.ZERO;
                })
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add
                );

        order.setTotalAmount(
                total.setScale(2, RoundingMode.HALF_UP)
        );

        orderRepository.save(order);
    }


    // =========================================================
    // UPDATE STOCK STATUS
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

        inventory.setLastUpdated(
                LocalDateTime.now()
        );
    }


    // =========================================================
    // CONVERT TO DTO
    // =========================================================

    private OrderItemResponseDTO convertToDTO(
            OrderItem orderItem) {

        OrderItemResponseDTO dto =
                new OrderItemResponseDTO();

        dto.setId(orderItem.getId());

        dto.setProductName(
                orderItem.getProduct()
                        .getProductName());

        dto.setQuantity(
                orderItem.getQuantity());

        dto.setUnitPrice(
                orderItem.getUnitPrice());

        dto.setGrossSubtotal(
                orderItem.getGrossSubtotal());

        dto.setDiscountAmount(
                orderItem.getDiscountAmount());

        dto.setSubtotal(
                orderItem.getSubtotal());

        return dto;
    }
}