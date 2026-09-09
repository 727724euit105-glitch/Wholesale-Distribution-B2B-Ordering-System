package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.InvoiceResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Invoice;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.InvoiceStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Order;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.OrderItem;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.InvoiceRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderItemRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class InvoiceService {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Transactional
    public InvoiceResponseDTO generateInvoice(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order Not Found"));

        Dealer dealer = order.getDealer();

        if (dealer == null) {
            throw new ResourceNotFoundException("Dealer Not Found");
        }

        if (invoiceRepository.findByOrderId(orderId).isPresent()) {
            throw new IllegalArgumentException(
                    "Invoice already exists for this order"
            );
        }

        List<OrderItem> orderItems =
                orderItemRepository.findByOrderId(orderId);

        if (orderItems.isEmpty()) {
            throw new IllegalArgumentException(
                    "Cannot generate invoice for an order without items"
            );
        }

        // Calculate taxable amount
        BigDecimal taxableAmount = BigDecimal.ZERO;

        for (OrderItem item : orderItems) {

            BigDecimal subtotal = item.getSubtotal();

            if (subtotal != null) {
                taxableAmount = taxableAmount.add(subtotal);
            }
        }

        // Calculate GST
        BigDecimal cgstAmount = BigDecimal.ZERO;
        BigDecimal sgstAmount = BigDecimal.ZERO;
        BigDecimal igstAmount = BigDecimal.ZERO;

        for (OrderItem item : orderItems) {

            if (item.getProduct() == null) {
                continue;
            }

            BigDecimal subtotal = item.getSubtotal();

            if (subtotal == null) {
                subtotal = BigDecimal.ZERO;
            }

            BigDecimal gstRate =
                    item.getProduct().getGstRate();

            if (gstRate == null) {
                continue;
            }

            if (gstRate.compareTo(BigDecimal.ZERO) < 0
                    || gstRate.compareTo(BigDecimal.valueOf(100)) > 0) {

                throw new IllegalArgumentException(
                        "Invalid GST rate for product: "
                                + item.getProduct().getProductName()
                );
            }

            /*
             * For now we treat the invoice as an intra-state invoice.
             *
             * Example:
             * GST = 18%
             * CGST = 9%
             * SGST = 9%
             */

            BigDecimal totalItemTax =
                    subtotal
                            .multiply(gstRate)
                            .divide(
                                    BigDecimal.valueOf(100),
                                    2,
                                    RoundingMode.HALF_UP
                            );

            BigDecimal halfTax =
                    totalItemTax
                            .divide(
                                    BigDecimal.valueOf(2),
                                    2,
                                    RoundingMode.HALF_UP
                            );

            cgstAmount = cgstAmount.add(halfTax);
            sgstAmount = sgstAmount.add(halfTax);
        }

        BigDecimal totalTax =
                cgstAmount
                        .add(sgstAmount)
                        .add(igstAmount);

        BigDecimal totalAmount =
                taxableAmount.add(totalTax);

        Invoice invoice = new Invoice();

        invoice.setOrder(order);
        invoice.setDealer(dealer);
        invoice.setInvoiceDate(LocalDate.now());

        // Temporary value is required because invoiceNumber is NOT NULL.
        // It will be replaced with the final number after the database
        // generates the invoice ID.
        invoice.setInvoiceNumber("TEMP");

        invoice.setTaxableAmount(taxableAmount);
        invoice.setCgstAmount(cgstAmount);
        invoice.setSgstAmount(sgstAmount);
        invoice.setIgstAmount(igstAmount);
        invoice.setTotalTax(totalTax);
        invoice.setTotalAmount(totalAmount);

        invoice.setStatus(InvoiceStatus.GENERATED);
        invoice.setCreatedAt(LocalDateTime.now());

        /*
         * Force the INSERT immediately so that MySQL generates
         * the invoice ID before we create the invoice number.
         */
        Invoice savedInvoice =
                invoiceRepository.saveAndFlush(invoice);

        if (savedInvoice.getId() == null) {
            throw new IllegalStateException(
                    "Invoice ID was not generated"
            );
        }

        /*
         * Generate the final invoice number using the
         * database-generated unique ID.
         *
         * Example:
         * ID = 123
         * Invoice Number = INV-000123
         */
        savedInvoice.setInvoiceNumber(
                String.format(
                        "INV-%06d",
                        savedInvoice.getId()
                )
        );

        /*
         * Flush the final invoice number to the database
         * inside the same transaction.
         */
        savedInvoice =
                invoiceRepository.saveAndFlush(savedInvoice);

        return convertToDTO(savedInvoice);
    }

    public InvoiceResponseDTO getInvoiceById(Long id) {

        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Invoice Not Found"));

        return convertToDTO(invoice);
    }

    public InvoiceResponseDTO getInvoiceByOrderId(Long orderId) {

        Invoice invoice = invoiceRepository.findByOrderId(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Invoice Not Found for this order"));

        return convertToDTO(invoice);
    }

    public List<InvoiceResponseDTO> getAllInvoices() {

        return invoiceRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional
    public InvoiceResponseDTO cancelInvoice(Long id) {

        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Invoice Not Found"));

        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new IllegalArgumentException(
                    "Invoice is already cancelled"
            );
        }

        invoice.setStatus(InvoiceStatus.CANCELLED);

        Invoice updatedInvoice =
                invoiceRepository.save(invoice);

        return convertToDTO(updatedInvoice);
    }

    private InvoiceResponseDTO convertToDTO(Invoice invoice) {

        InvoiceResponseDTO dto = new InvoiceResponseDTO();

        dto.setId(invoice.getId());
        dto.setInvoiceNumber(invoice.getInvoiceNumber());

        if (invoice.getOrder() != null) {
            dto.setOrderId(invoice.getOrder().getId());
        }

        if (invoice.getDealer() != null) {
            dto.setDealerName(
                    invoice.getDealer().getDealerName()
            );
        }

        dto.setInvoiceDate(invoice.getInvoiceDate());
        dto.setTaxableAmount(invoice.getTaxableAmount());
        dto.setCgstAmount(invoice.getCgstAmount());
        dto.setSgstAmount(invoice.getSgstAmount());
        dto.setIgstAmount(invoice.getIgstAmount());
        dto.setTotalTax(invoice.getTotalTax());
        dto.setTotalAmount(invoice.getTotalAmount());
        dto.setStatus(invoice.getStatus());

        return dto;
    }
}