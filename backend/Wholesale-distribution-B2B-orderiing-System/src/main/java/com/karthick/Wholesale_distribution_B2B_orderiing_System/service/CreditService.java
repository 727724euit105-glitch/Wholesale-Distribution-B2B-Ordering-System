package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.CreditLimitExceededException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class CreditService {

    public void validateCredit(
            Dealer dealer,
            BigDecimal newOrderAmount) {

        BigDecimal creditLimit =
                dealer.getCreditLimit() != null
                        ? dealer.getCreditLimit()
                        : BigDecimal.ZERO;

        BigDecimal outstandingAmount =
                dealer.getOutstandingAmount() != null
                        ? dealer.getOutstandingAmount()
                        : BigDecimal.ZERO;

        BigDecimal availableCredit =
                creditLimit.subtract(outstandingAmount);

        if (newOrderAmount.compareTo(availableCredit) > 0) {

            throw new CreditLimitExceededException(
                    "Credit limit exceeded. Available credit: "
                            + availableCredit
            );
        }
    }

    public void increaseOutstanding(
            Dealer dealer,
            BigDecimal amount) {

        BigDecimal currentOutstanding =
                dealer.getOutstandingAmount() != null
                        ? dealer.getOutstandingAmount()
                        : BigDecimal.ZERO;

        dealer.setOutstandingAmount(
                currentOutstanding.add(amount)
        );
    }

    public void decreaseOutstanding(
            Dealer dealer,
            BigDecimal amount) {

        BigDecimal currentOutstanding =
                dealer.getOutstandingAmount() != null
                        ? dealer.getOutstandingAmount()
                        : BigDecimal.ZERO;

        BigDecimal newOutstanding =
                currentOutstanding.subtract(amount);

        if (newOutstanding.compareTo(BigDecimal.ZERO) < 0) {
            newOutstanding = BigDecimal.ZERO;
        }

        dealer.setOutstandingAmount(newOutstanding);
    }
}