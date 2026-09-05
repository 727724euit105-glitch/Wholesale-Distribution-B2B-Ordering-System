package com.karthick.Wholesale_distribution_B2B_orderiing_System.exception;

public class InsufficientStockException extends RuntimeException {

    public InsufficientStockException(String message) {
        super(message);
    }
}