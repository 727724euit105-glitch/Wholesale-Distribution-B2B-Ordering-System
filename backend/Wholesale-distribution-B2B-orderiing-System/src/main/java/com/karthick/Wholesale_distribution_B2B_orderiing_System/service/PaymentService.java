package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.PaymentRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.PaymentResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Payment;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    @Autowired
    private DealerRepository dealerRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private CreditService creditService;


    // =====================================================
    // RECORD PAYMENT
    // =====================================================

    @Transactional
    public void makePayment(PaymentRequestDTO dto) {

        Dealer dealer = dealerRepository
                .findById(dto.getDealerId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Dealer Not Found"
                        )
                );

        // Reduce dealer outstanding amount
        creditService.decreaseOutstanding(
                dealer,
                dto.getAmount()
        );

        dealerRepository.save(dealer);


        // Create payment history record
        Payment payment = new Payment();

        payment.setDealer(dealer);

        payment.setAmount(
                dto.getAmount()
        );

        payment.setPaymentDate(
                LocalDateTime.now()
        );

        paymentRepository.save(payment);
    }


    // =====================================================
    // GET ALL PAYMENTS
    // ADMIN + SALESPERSON
    // =====================================================

    public List<PaymentResponseDTO> getAllPayments() {

        return paymentRepository
                .findAll()
                .stream()
                .map(payment -> new PaymentResponseDTO(
                        payment.getId(),
                        payment.getDealer().getId(),
                        payment.getDealer().getDealerName(),
                        payment.getAmount(),
                        payment.getPaymentDate()
                ))
                .toList();
    }


    // =====================================================
    // GET PAYMENTS BY DEALER
    // =====================================================

    public List<PaymentResponseDTO> getPaymentsByDealer(
            Long dealerId) {

        return paymentRepository
                .findByDealerIdOrderByPaymentDateDesc(dealerId)
                .stream()
                .map(payment -> new PaymentResponseDTO(
                        payment.getId(),
                        payment.getDealer().getId(),
                        payment.getDealer().getDealerName(),
                        payment.getAmount(),
                        payment.getPaymentDate()
                ))
                .toList();
    }
}