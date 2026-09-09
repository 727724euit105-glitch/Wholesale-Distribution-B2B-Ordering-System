package com.karthick.Wholesale_distribution_B2B_orderiing_System.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingPathVariableException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
    public ResponseEntity<?> handleAccessDenied(
            org.springframework.security.access.AccessDeniedException ex) {

        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(Map.of(
                        "status", 403,
                        "error", "Forbidden",
                        "message", ex.getMessage()
                ));
    }

    @ExceptionHandler(ProductNotFoundException.class)
    public ProblemDetail handleProductNotFound(
            ProductNotFoundException ex) {

        return createProblemDetail(
                HttpStatus.NOT_FOUND,
                "Product Not Found",
                ex.getMessage()
        );
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleResourceNotFound(
            ResourceNotFoundException ex) {

        return createProblemDetail(
                HttpStatus.NOT_FOUND,
                "Resource Not Found",
                ex.getMessage()
        );
    }

    @ExceptionHandler(CreditLimitExceededException.class)
    public ProblemDetail handleCreditLimitExceeded(
            CreditLimitExceededException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Credit Limit Exceeded",
                ex.getMessage()
        );
    }

    @ExceptionHandler(SchemeExpiredException.class)
    public ProblemDetail handleSchemeExpired(
            SchemeExpiredException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Scheme Expired",
                ex.getMessage()
        );
    }

    @ExceptionHandler(SchemeBudgetExhaustedException.class)
    public ProblemDetail handleSchemeBudgetExhausted(
            SchemeBudgetExhaustedException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Scheme Budget Exhausted",
                ex.getMessage()
        );
    }

    @ExceptionHandler(InsufficientStockException.class)
    public ProblemDetail handleInsufficientStock(
            InsufficientStockException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Insufficient Stock",
                ex.getMessage()
        );
    }

    @ExceptionHandler(InvalidOrderStatusException.class)
    public ProblemDetail handleInvalidOrderStatus(
            InvalidOrderStatusException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Invalid Order Status",
                ex.getMessage()
        );
    }

    @ExceptionHandler(IRNGenerationFailedException.class)
    public ProblemDetail handleIRNGenerationFailed(
            IRNGenerationFailedException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "IRN Generation Failed",
                ex.getMessage()
        );
    }

    @ExceptionHandler(IRNCancellationException.class)
    public ProblemDetail handleIRNCancellation(
            IRNCancellationException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "IRN Cancellation Failed",
                ex.getMessage()
        );
    }

    @ExceptionHandler(ReturnWindowExpiredException.class)
    public ProblemDetail handleReturnWindowExpired(
            ReturnWindowExpiredException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Return Window Expired",
                ex.getMessage()
        );
    }

    @ExceptionHandler(ReturnQuantityExceededException.class)
    public ProblemDetail handleReturnQuantityExceeded(
            ReturnQuantityExceededException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Return Quantity Exceeded",
                ex.getMessage()
        );
    }

    @ExceptionHandler(InvalidReturnStatusException.class)
    public ProblemDetail handleInvalidReturnStatus(
            InvalidReturnStatusException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Invalid Return Status",
                ex.getMessage()
        );
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidationErrors(
            MethodArgumentNotValidException ex) {

        ProblemDetail problemDetail =
                ProblemDetail.forStatusAndDetail(
                        HttpStatus.BAD_REQUEST,
                        "Request validation failed"
                );

        problemDetail.setTitle("Validation Error");

        Map<String, String> errors = new LinkedHashMap<>();

        ex.getBindingResult()
                .getFieldErrors()
                .forEach(error ->
                        errors.put(
                                error.getField(),
                                error.getDefaultMessage()
                        )
                );

        problemDetail.setProperty("errors", errors);

        return problemDetail;
    }
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail handleHttpMessageNotReadable(
            HttpMessageNotReadableException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Malformed Request",
                "Request body is missing, malformed, or contains invalid data"
        );
    }
    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail handleIllegalArgumentException(
            IllegalArgumentException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Bad Request",
                ex.getMessage()
        );
    }
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ProblemDetail handleMethodNotSupported(
            HttpRequestMethodNotSupportedException ex) {

        return createProblemDetail(
                HttpStatus.METHOD_NOT_ALLOWED,
                "Method Not Allowed",
                "HTTP method '" + ex.getMethod() + "' is not supported for this endpoint"
        );
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleGenericException(
            Exception ex) {

        return createProblemDetail(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal Server Error",
                "An unexpected error occurred"
        );
    }
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ProblemDetail handleHttpMediaTypeNotSupported(
            HttpMediaTypeNotSupportedException ex) {

        return createProblemDetail(
                HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                "Unsupported Media Type",
                "Content-Type '" + ex.getContentType()
                        + "' is not supported for this endpoint"
        );
    }
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ProblemDetail handleMissingServletRequestParameter(
            MissingServletRequestParameterException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Missing Request Parameter",
                "Required request parameter '" + ex.getParameterName() + "' is missing"
        );
    }
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ProblemDetail handleMethodArgumentTypeMismatch(
            MethodArgumentTypeMismatchException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Invalid Request Parameter",
                "Invalid value for parameter '" + ex.getName() + "'"
        );
    }
    @ExceptionHandler(MissingPathVariableException.class)
    public ProblemDetail handleMissingPathVariable(
            MissingPathVariableException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Missing Path Variable",
                "Required path variable '" + ex.getVariableName() + "' is missing"
        );
    }
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrityViolation(
            DataIntegrityViolationException ex) {

        return createProblemDetail(
                HttpStatus.CONFLICT,
                "Data Conflict",
                "The requested operation conflicts with existing data"
        );
    }
    @ExceptionHandler(ExternalIntegrationException.class)
    public ProblemDetail handleExternalIntegration(
            ExternalIntegrationException ex) {

        return createProblemDetail(
                HttpStatus.BAD_GATEWAY,
                "External Integration Error",
                ex.getMessage()
        );
    }
    @ExceptionHandler(MissingRequestHeaderException.class)
    public ProblemDetail handleMissingRequestHeader(
            MissingRequestHeaderException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Missing Request Header",
                "Required request header '" + ex.getHeaderName() + "' is missing"
        );
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ProblemDetail handleMissingServletRequestPart(
            MissingServletRequestPartException ex) {

        return createProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Missing Request Part",
                "Required request part '" + ex.getRequestPartName() + "' is missing"
        );
    }
    private ProblemDetail createProblemDetail(
            HttpStatus status,
            String title,
            String detail) {

        ProblemDetail problemDetail =
                ProblemDetail.forStatusAndDetail(status, detail);

        problemDetail.setTitle(title);

        return problemDetail;
    }
}