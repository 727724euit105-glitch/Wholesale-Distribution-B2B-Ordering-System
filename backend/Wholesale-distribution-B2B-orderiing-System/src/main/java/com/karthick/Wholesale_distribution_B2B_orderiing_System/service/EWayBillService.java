
        package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoice;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoiceStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EWayBill;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EWayBillStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ExternalIntegrationException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.ewaybill.EWayBillProvider;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.ewaybill.EWayBillProviderResponse;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.EInvoiceRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.EWayBillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class EWayBillService {

    @Autowired
    private EWayBillRepository eWayBillRepository;

    @Autowired
    private EInvoiceRepository eInvoiceRepository;

    @Autowired
    private EWayBillProvider eWayBillProvider;


    @Transactional
    public EWayBillResponseDTO generateEWayBill(
            Long eInvoiceId,
            EWayBillRequestDTO dto) {

        EInvoice eInvoice =
                eInvoiceRepository.findById(eInvoiceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "E-Invoice Not Found"
                                ));

        // Business rule:
        // E-Way Bill can only be generated for a valid E-Invoice
        if (eInvoice.getStatus() != EInvoiceStatus.GENERATED) {

            throw new IllegalArgumentException(
                    "E-Way Bill can only be generated for a valid generated E-Invoice"
            );
        }

        // Business rule:
        // Prevent duplicate E-Way Bills
        if (eWayBillRepository
                .findByEInvoiceId(eInvoiceId)
                .isPresent()) {

            throw new IllegalArgumentException(
                    "E-Way Bill already exists for this E-Invoice"
            );
        }

        try {

            // Call external E-Way Bill provider
            EWayBillProviderResponse providerResponse =
                    eWayBillProvider.generateEWayBill(
                            eInvoice,
                            dto
                    );

            // Provider returned an empty response
            if (providerResponse == null) {

                throw new ExternalIntegrationException(
                        "E-Way Bill provider returned an empty response"
                );
            }

            // Provider did not return a valid E-Way Bill number
            if (providerResponse.getEwayBillNumber() == null
                    || providerResponse.getEwayBillNumber().isBlank()) {

                throw new ExternalIntegrationException(
                        "E-Way Bill provider did not return an E-Way Bill number"
                );
            }

            EWayBill eWayBill =
                    new EWayBill();

            eWayBill.setEInvoice(
                    eInvoice
            );

            eWayBill.setEwayBillNumber(
                    providerResponse.getEwayBillNumber()
            );

            eWayBill.setTransportMode(
                    dto.getTransportMode()
            );

            eWayBill.setVehicleNumber(
                    dto.getVehicleNumber()
            );

            eWayBill.setTransporterName(
                    dto.getTransporterName()
            );

            LocalDateTime generatedAt =
                    providerResponse.getGeneratedAt() != null
                            ? providerResponse.getGeneratedAt()
                            : LocalDateTime.now();

            eWayBill.setGeneratedAt(
                    generatedAt
            );

            eWayBill.setStatus(
                    EWayBillStatus.GENERATED
            );

            EWayBill savedEWayBill =
                    eWayBillRepository.save(eWayBill);

            return convertToDTO(
                    savedEWayBill
            );

        } catch (ExternalIntegrationException ex) {

            // Preserve the integration-specific exception
            throw ex;

        } catch (Exception ex) {

            // Convert unexpected provider failures
            // into a standard integration exception
            throw new ExternalIntegrationException(
                    "E-Way Bill provider integration failed",
                    ex
            );
        }
    }


    public EWayBillResponseDTO getById(Long id) {

        EWayBill eWayBill =
                eWayBillRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "E-Way Bill Not Found"
                                ));

        return convertToDTO(
                eWayBill
        );
    }


    public EWayBillResponseDTO getByEInvoiceId(
            Long eInvoiceId) {

        EWayBill eWayBill =
                eWayBillRepository
                        .findByEInvoiceId(eInvoiceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "E-Way Bill Not Found for this E-Invoice"
                                ));

        return convertToDTO(
                eWayBill
        );
    }


    private EWayBillResponseDTO convertToDTO(
            EWayBill eWayBill) {

        EWayBillResponseDTO dto =
                new EWayBillResponseDTO();

        dto.setId(
                eWayBill.getId()
        );

        if (eWayBill.getEInvoice() != null) {

            dto.setEInvoiceId(
                    eWayBill.getEInvoice().getId()
            );
        }

        dto.setEwayBillNumber(
                eWayBill.getEwayBillNumber()
        );

        dto.setTransportMode(
                eWayBill.getTransportMode()
        );

        dto.setVehicleNumber(
                eWayBill.getVehicleNumber()
        );

        dto.setTransporterName(
                eWayBill.getTransporterName()
        );

        dto.setGeneratedAt(
                eWayBill.getGeneratedAt()
        );

        dto.setStatus(
                eWayBill.getStatus()
        );

        return dto;
    }
}

