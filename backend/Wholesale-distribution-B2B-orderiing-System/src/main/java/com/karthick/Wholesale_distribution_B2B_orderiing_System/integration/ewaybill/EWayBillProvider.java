package com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.ewaybill;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoice;

public interface EWayBillProvider {

    EWayBillProviderResponse generateEWayBill(
            EInvoice eInvoice,
            EWayBillRequestDTO request
    );
}