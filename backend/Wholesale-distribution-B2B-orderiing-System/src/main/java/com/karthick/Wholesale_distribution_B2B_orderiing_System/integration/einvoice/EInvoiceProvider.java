package com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.einvoice;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Invoice;

public interface EInvoiceProvider {

    EInvoiceProviderResponse generateIRN(Invoice invoice);

    void cancelIRN(
            String irn,
            String reason,
            String remarks
    );
}