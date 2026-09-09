package com.karthick.Wholesale_distribution_B2B_orderiing_System.exception;

public class ExternalIntegrationException extends RuntimeException {

    public ExternalIntegrationException(String message) {
        super(message);
    }

    public ExternalIntegrationException(String message, Throwable cause) {
        super(message, cause);
    }
}