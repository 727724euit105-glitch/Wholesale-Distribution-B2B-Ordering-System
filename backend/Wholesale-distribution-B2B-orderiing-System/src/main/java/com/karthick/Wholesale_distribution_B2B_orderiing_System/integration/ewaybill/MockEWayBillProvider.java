package com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.ewaybill;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoice;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@ConditionalOnProperty(
        name = "ewaybill.provider",
        havingValue = "mock"
)
public class MockEWayBillProvider implements EWayBillProvider {

    @Override
    public EWayBillProviderResponse generateEWayBill(
            EInvoice eInvoice,
            EWayBillRequestDTO request) {

        String ewayBillNumber =
                "EWB-" + System.currentTimeMillis();

        return new EWayBillProviderResponse(
                ewayBillNumber,
                LocalDateTime.now()
        );
    }
}