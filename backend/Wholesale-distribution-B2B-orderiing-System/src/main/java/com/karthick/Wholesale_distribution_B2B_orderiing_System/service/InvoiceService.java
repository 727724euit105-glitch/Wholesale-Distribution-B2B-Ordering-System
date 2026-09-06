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

        double taxableAmount = 0.0;

        for (OrderItem item : orderItems) {

            Double subtotal = item.getSubtotal();

            if (subtotal != null) {
                taxableAmount += subtotal;
            }
        }

        // 6. Calculate GST
        double cgstAmount = 0.0;
        double sgstAmount = 0.0;
        double igstAmount = 0.0;

        for (OrderItem item : orderItems) {

            if (item.getProduct() == null) {
                continue;
            }
            Double subtotal = item.getSubtotal();
            if (subtotal == null) {
                subtotal = 0.0;
            }
            Double gstRate = item.getProduct().getGstRate();

            if (gstRate == null) {
                continue;
            }

            if (gstRate < 0 || gstRate > 100) {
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
            double totalItemTax =
                    subtotal * gstRate / 100.0;

            cgstAmount += totalItemTax / 2.0;
            sgstAmount += totalItemTax / 2.0;
        }
        double totalTax =
                cgstAmount + sgstAmount + igstAmount;

        double totalAmount =
                taxableAmount + totalTax;

        Invoice invoice = new Invoice();

        invoice.setOrder(order);
        invoice.setDealer(dealer);
        invoice.setInvoiceDate(LocalDate.now());

        invoice.setInvoiceNumber("TEMP");

        invoice.setTaxableAmount(taxableAmount);
        invoice.setCgstAmount(cgstAmount);
        invoice.setSgstAmount(sgstAmount);
        invoice.setIgstAmount(igstAmount);
        invoice.setTotalTax(totalTax);
        invoice.setTotalAmount(totalAmount);
        invoice.setStatus(InvoiceStatus.GENERATED);
        invoice.setCreatedAt(LocalDateTime.now());

        Invoice savedInvoice =
                invoiceRepository.save(invoice);

        savedInvoice.setInvoiceNumber(
                String.format("INV-%06d", savedInvoice.getId())
        );

        savedInvoice =
                invoiceRepository.save(savedInvoice);

        return convertToDTO(savedInvoice);
    }

    public InvoiceResponseDTO getInvoiceById(Long id) {

        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Invoice Not Found"));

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
                        new ResourceNotFoundException("Invoice Not Found"));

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
            dto.setDealerName(invoice.getDealer().getDealerName());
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