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

        // 1. Find Order
        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order Not Found"));

        // 2. Find Product
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product Not Found"));

        // 3. Find Inventory
        Inventory inventory = inventoryRepository
                .findByProductId(dto.getProductId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Inventory Not Found"));

        // 4. Validate dealer
        Dealer dealer = order.getDealer();

        if (dealer == null) {
            throw new ResourceNotFoundException(
                    "Dealer Not Found");
        }

        // 5. Validate quantity
        if (dto.getQuantity() == null || dto.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than 0");
        }

        // 6. Check inventory
        if (inventory.getCurrentStock() < dto.getQuantity()) {

            throw new InsufficientStockException(
                    "Insufficient stock. Available stock: "
                            + inventory.getCurrentStock()
            );
        }

        Double unitPrice = product.getPrice();

        Double grossSubtotal =
                unitPrice * dto.getQuantity();

        Double discountAmount =
                schemeService.calculateDiscount(
                        product,
                        dto.getQuantity(),
                        grossSubtotal
                );

        Double subtotal =
                grossSubtotal - discountAmount;

        creditService.validateCredit(
                dealer,
                subtotal
        );

        // 9. Create OrderItem
        OrderItem orderItem = new OrderItem();

        orderItem.setOrder(order);
        orderItem.setProduct(product);
        orderItem.setQuantity(dto.getQuantity());
        orderItem.setUnitPrice(unitPrice);

        orderItem.setGrossSubtotal(grossSubtotal);
        orderItem.setDiscountAmount(discountAmount);
        orderItem.setSubtotal(subtotal);
        // 10. Deduct inventory
        int remainingStock =
                inventory.getCurrentStock()
                        - dto.getQuantity();

        inventory.setCurrentStock(remainingStock);

        updateStockStatus(inventory);

        inventory.setLastUpdated(
                LocalDateTime.now()
        );

        inventoryRepository.save(inventory);

        // 11. Save OrderItem
        OrderItem savedOrderItem =
                orderItemRepository.save(orderItem);
        schemeService.consumeBudget(
                product,
                discountAmount
        );

        // 12. Recalculate order total
        recalculateOrderTotal(order);

        // 13. Increase dealer outstanding
        creditService.increaseOutstanding(
                dealer,
                subtotal
        );

        dealerRepository.save(dealer);

        return convertToDTO(savedOrderItem);
    }


    // =========================================================
    // GET ITEMS BY ORDER
    // =========================================================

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


    // =========================================================
    // GET ALL ORDER ITEMS
    // =========================================================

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

        // 1. Find existing OrderItem
        OrderItem orderItem =
                orderItemRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Item Not Found"));

        // 2. Validate quantity
        if (dto.getQuantity() == null || dto.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than 0");
        }

        // 3. Get existing order
        Order order = orderItem.getOrder();

        if (order == null) {
            throw new ResourceNotFoundException(
                    "Order Not Found");
        }

        // We keep the OrderItem in its existing order.
        // The orderId from DTO must match the existing order.
        if (!order.getId().equals(dto.getOrderId())) {
            throw new IllegalArgumentException(
                    "Order Item cannot be moved to another order");
        }

        // 4. Get dealer
        Dealer dealer = order.getDealer();

        if (dealer == null) {
            throw new ResourceNotFoundException(
                    "Dealer Not Found");
        }

        // 5. Get old product
        Product oldProduct = orderItem.getProduct();

        if (oldProduct == null) {
            throw new ProductNotFoundException(
                    "Old Product Not Found");
        }

        // 6. Get new product
        Product newProduct =
                productRepository.findById(dto.getProductId())
                        .orElseThrow(() ->
                                new ProductNotFoundException(
                                        "Product Not Found"));

        // 7. Store old values
        int oldQuantity =
                orderItem.getQuantity();

        Double oldSubtotal =
                orderItem.getSubtotal();

        if (oldSubtotal == null) {
            oldSubtotal = 0.0;
        }

        // 8. Calculate new values
        Double newUnitPrice =
                newProduct.getPrice();

        Double newSubtotal =
                newUnitPrice * dto.getQuantity();

        // 9. Calculate credit difference
        Double creditDifference =
                newSubtotal - oldSubtotal;


        // =====================================================
        // CREDIT VALIDATION
        // =====================================================

        if (creditDifference > 0) {

            creditService.validateCredit(
                    dealer,
                    creditDifference
            );
        }


        // =====================================================
        // SAME PRODUCT
        // =====================================================

        if (oldProduct.getId()
                .equals(newProduct.getId())) {

            Inventory inventory =
                    inventoryRepository
                            .findByProductId(
                                    oldProduct.getId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Inventory Not Found"));

            // Restore old quantity
            int restoredStock =
                    inventory.getCurrentStock()
                            + oldQuantity;

            inventory.setCurrentStock(
                    restoredStock
            );

            // Check stock for new quantity
            if (inventory.getCurrentStock()
                    < dto.getQuantity()) {

                throw new InsufficientStockException(
                        "Insufficient stock. Available stock: "
                                + inventory.getCurrentStock()
                );
            }

            // Deduct new quantity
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
        }


        // =====================================================
        // DIFFERENT PRODUCT
        // =====================================================

        else {

            // -----------------------------------------------
            // Restore old product stock
            // -----------------------------------------------

            Inventory oldInventory =
                    inventoryRepository
                            .findByProductId(
                                    oldProduct.getId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Old Product Inventory Not Found"));

            oldInventory.setCurrentStock(
                    oldInventory.getCurrentStock()
                            + oldQuantity
            );

            updateStockStatus(oldInventory);

            oldInventory.setLastUpdated(
                    LocalDateTime.now()
            );

            inventoryRepository.save(oldInventory);


            // -----------------------------------------------
            // Find new product inventory
            // -----------------------------------------------

            Inventory newInventory =
                    inventoryRepository
                            .findByProductId(
                                    newProduct.getId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "New Product Inventory Not Found"));


            // -----------------------------------------------
            // Check new product stock
            // -----------------------------------------------

            if (newInventory.getCurrentStock()
                    < dto.getQuantity()) {

                throw new InsufficientStockException(
                        "Insufficient stock for new product. Available stock: "
                                + newInventory.getCurrentStock()
                );
            }


            // -----------------------------------------------
            // Deduct new product stock
            // -----------------------------------------------

            int remainingStock =
                    newInventory.getCurrentStock()
                            - dto.getQuantity();

            newInventory.setCurrentStock(
                    remainingStock
            );

            updateStockStatus(newInventory);

            newInventory.setLastUpdated(
                    LocalDateTime.now()
            );

            inventoryRepository.save(newInventory);
        }


        // =====================================================
        // UPDATE CREDIT
        // =====================================================

        if (creditDifference > 0) {

            creditService.increaseOutstanding(
                    dealer,
                    creditDifference
            );

        } else if (creditDifference < 0) {

            creditService.decreaseOutstanding(
                    dealer,
                    Math.abs(creditDifference)
            );
        }

        dealerRepository.save(dealer);


        // =====================================================
        // UPDATE ORDER ITEM
        // =====================================================

        orderItem.setProduct(newProduct);
        orderItem.setQuantity(dto.getQuantity());
        orderItem.setUnitPrice(newUnitPrice);
        orderItem.setSubtotal(newSubtotal);

        OrderItem updatedOrderItem =
                orderItemRepository.save(orderItem);


        // =====================================================
        // RECALCULATE ORDER TOTAL
        // =====================================================

        recalculateOrderTotal(order);

        return convertToDTO(updatedOrderItem);
    }


    // =========================================================
    // DELETE ORDER ITEM
    // =========================================================

    @Transactional
    public void deleteOrderItem(Long id) {

        // 1. Find OrderItem
        OrderItem orderItem =
                orderItemRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Order Item Not Found"));

        // 2. Get order
        Order order =
                orderItem.getOrder();

        if (order == null) {
            throw new ResourceNotFoundException(
                    "Order Not Found");
        }

        // 3. Get dealer
        Dealer dealer =
                order.getDealer();

        if (dealer == null) {
            throw new ResourceNotFoundException(
                    "Dealer Not Found");
        }

        // 4. Get product inventory
        Inventory inventory =
                inventoryRepository
                        .findByProductId(
                                orderItem.getProduct().getId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Inventory Not Found"));

        // 5. Restore stock
        inventory.setCurrentStock(
                inventory.getCurrentStock()
                        + orderItem.getQuantity()
        );

        updateStockStatus(inventory);

        inventory.setLastUpdated(
                LocalDateTime.now()
        );

        inventoryRepository.save(inventory);


        // =====================================================
        // REDUCE DEALER OUTSTANDING
        // =====================================================

        Double subtotal =
                orderItem.getSubtotal();

        if (subtotal == null) {
            subtotal = 0.0;
        }

        creditService.decreaseOutstanding(
                dealer,
                subtotal
        );

        dealerRepository.save(dealer);
        orderItemRepository.delete(orderItem);
        recalculateOrderTotal(order);
    }
    private void recalculateOrderTotal(Order order) {

        List<OrderItem> items =
                orderItemRepository
                        .findByOrderId(order.getId());

        double total = items.stream()
                .mapToDouble(item -> {

                    Double subtotal =
                            item.getSubtotal();

                    return subtotal != null
                            ? subtotal
                            : 0.0;
                })
                .sum();

        order.setTotalAmount(total);

        orderRepository.save(order);
    }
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