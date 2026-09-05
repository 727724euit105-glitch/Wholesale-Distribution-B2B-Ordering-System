package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.PaymentRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {

    @Autowired
    private DealerRepository dealerRepository;

    @Autowired
    private CreditService creditService;

    @Transactional
    public void makePayment(PaymentRequestDTO dto) {

        Dealer dealer = dealerRepository.findById(dto.getDealerId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Dealer Not Found"));

        creditService.decreaseOutstanding(
                dealer,
                dto.getAmount()
        );

        dealerRepository.save(dealer);
    }
}