package com.karthick.Wholesale_distribution_B2B_orderiing_System.exception;

public class CreditLimitExceededException extends RuntimeException {

    public CreditLimitExceededException(String message) {
        super(message);
    }
}