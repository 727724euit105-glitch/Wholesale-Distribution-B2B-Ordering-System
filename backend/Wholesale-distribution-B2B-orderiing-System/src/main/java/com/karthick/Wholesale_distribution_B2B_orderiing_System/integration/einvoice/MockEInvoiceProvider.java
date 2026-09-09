package com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.einvoice;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Invoice;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;

@Component
@ConditionalOnProperty(
        name = "einvoice.provider",
        havingValue = "mock"
)
public class MockEInvoiceProvider implements EInvoiceProvider {

    @Override
    public EInvoiceProviderResponse generateIRN(Invoice invoice) {

        String source =
                invoice.getInvoiceNumber()
                        + "-"
                        + invoice.getId()
                        + "-"
                        + invoice.getTotalAmount()
                        + "-"
                        + invoice.getInvoiceDate();

        String irn = generateHash(source);

        LocalDateTime now =
                LocalDateTime.now();

        return new EInvoiceProviderResponse(
                irn,
                "ACK-" + invoice.getId(),
                now
        );
    }

    @Override
    public void cancelIRN(
            String irn,
            String reason,
            String remarks) {

        // Mock provider:
        // No external API call is required.
    }

    private String generateHash(String source) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash =
                    digest.digest(
                            source.getBytes(
                                    StandardCharsets.UTF_8
                            )
                    );

            StringBuilder hexString =
                    new StringBuilder();

            for (byte b : hash) {

                String hex =
                        Integer.toHexString(
                                0xff & b
                        );

                if (hex.length() == 1) {
                    hexString.append('0');
                }

                hexString.append(hex);
            }

            return hexString.toString();

        } catch (NoSuchAlgorithmException ex) {

            throw new IllegalStateException(
                    "Unable to generate mock IRN",
                    ex
            );
        }
    }
}