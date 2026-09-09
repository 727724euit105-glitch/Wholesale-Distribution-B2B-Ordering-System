package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.CreditLimitExceededException;
import org.testng.annotations.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class CreditServiceTests {

    private final CreditService creditService = new CreditService();

    @Test
    void validateCredit_shouldAllowOrderWithinCreditLimit() {

        Dealer dealer = new Dealer();
        dealer.setCreditLimit(new BigDecimal("5000.00"));
        dealer.setOutstandingAmount(new BigDecimal("1000.00"));

        assertDoesNotThrow(() ->
                creditService.validateCredit(
                        dealer,
                        new BigDecimal("3000.00")
                )
        );
    }

    @Test
    void validateCredit_shouldRejectOrderExceedingCreditLimit() {

        Dealer dealer = new Dealer();
        dealer.setCreditLimit(new BigDecimal("5000.00"));
        dealer.setOutstandingAmount(new BigDecimal("1000.00"));

        assertThrows(
                CreditLimitExceededException.class,
                () -> creditService.validateCredit(
                        dealer,
                        new BigDecimal("5000.01")
                )
        );
    }

    @Test
    void increaseOutstanding_shouldIncreaseAmount() {

        Dealer dealer = new Dealer();
        dealer.setOutstandingAmount(new BigDecimal("500.00"));

        creditService.increaseOutstanding(
                dealer,
                new BigDecimal("300.00")
        );

        assertEquals(
                0,
                new BigDecimal("800.00")
                        .compareTo(dealer.getOutstandingAmount())
        );
    }

    @Test
    void decreaseOutstanding_shouldNotGoBelowZero() {

        Dealer dealer = new Dealer();
        dealer.setOutstandingAmount(new BigDecimal("500.00"));

        creditService.decreaseOutstanding(
                dealer,
                new BigDecimal("700.00")
        );

        assertEquals(
                0,
                BigDecimal.ZERO
                        .compareTo(dealer.getOutstandingAmount())
        );
    }
}