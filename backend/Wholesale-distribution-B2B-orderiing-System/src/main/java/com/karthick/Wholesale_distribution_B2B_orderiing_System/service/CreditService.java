package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.CreditLimitExceededException;
import org.springframework.stereotype.Service;

@Service
public class CreditService {

    public void validateCredit(
            Dealer dealer,
            Double newOrderAmount) {

        double availableCredit =
                dealer.getCreditLimit()
                        - dealer.getOutstandingAmount();

        if (newOrderAmount > availableCredit) {

            throw new CreditLimitExceededException(
                    "Credit limit exceeded. Available credit: "
                            + availableCredit
            );
        }
    }

    public void increaseOutstanding(
            Dealer dealer,
            Double amount) {

        dealer.setOutstandingAmount(
                dealer.getOutstandingAmount() + amount
        );
    }

    public void decreaseOutstanding(
            Dealer dealer,
            Double amount) {

        double newOutstanding =
                dealer.getOutstandingAmount() - amount;

        dealer.setOutstandingAmount(
                Math.max(newOutstanding, 0.0)
        );
    }
}