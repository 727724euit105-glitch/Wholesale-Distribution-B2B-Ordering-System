 package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EInvoiceResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoice;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoiceStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Invoice;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.InvoiceStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ExternalIntegrationException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.IRNCancellationException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.IRNGenerationFailedException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.einvoice.EInvoiceProvider;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.integration.einvoice.EInvoiceProviderResponse;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.EInvoiceRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class EInvoiceService {

    @Autowired
    private EInvoiceRepository eInvoiceRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private EInvoiceProvider eInvoiceProvider;


    @Transactional
    public EInvoiceResponseDTO generateIRN(Long invoiceId) {

        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Invoice Not Found"
                        ));

        // Business rule: cancelled invoices cannot generate IRN
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {

            throw new IRNGenerationFailedException(
                    "Cannot generate IRN for a cancelled invoice"
            );
        }

        // Business rule: prevent duplicate E-Invoice
        if (eInvoiceRepository.findByInvoiceId(invoiceId).isPresent()) {

            throw new IRNGenerationFailedException(
                    "E-Invoice already exists for this invoice"
            );
        }

        try {

            // External provider call
            EInvoiceProviderResponse providerResponse =
                    eInvoiceProvider.generateIRN(invoice);

            // External provider returned no response
            if (providerResponse == null) {

                throw new ExternalIntegrationException(
                        "E-Invoice provider returned an empty response"
                );
            }

            // External provider did not return a valid IRN
            if (providerResponse.getIrn() == null
                    || providerResponse.getIrn().isBlank()) {

                throw new ExternalIntegrationException(
                        "E-Invoice provider did not return an IRN"
                );
            }

            EInvoice eInvoice = new EInvoice();

            eInvoice.setInvoice(invoice);

            eInvoice.setIrn(
                    providerResponse.getIrn()
            );

            eInvoice.setAcknowledgementNumber(
                    providerResponse.getAcknowledgementNumber()
            );

            LocalDateTime generatedAt =
                    providerResponse.getAcknowledgementDate() != null
                            ? providerResponse.getAcknowledgementDate()
                            : LocalDateTime.now();

            eInvoice.setAcknowledgementDate(
                    generatedAt
            );

            eInvoice.setIrnGeneratedAt(
                    generatedAt
            );

            eInvoice.setStatus(
                    EInvoiceStatus.GENERATED
            );

            EInvoice savedEInvoice =
                    eInvoiceRepository.save(eInvoice);

            return convertToDTO(savedEInvoice);

        } catch (ExternalIntegrationException ex) {

            // Preserve the integration-specific exception
            throw ex;

        } catch (Exception ex) {

            // Any unexpected provider/integration failure
            throw new ExternalIntegrationException(
                    "E-Invoice provider integration failed",
                    ex
            );
        }
    }


    public EInvoiceResponseDTO getEInvoiceById(Long id) {

        EInvoice eInvoice =
                eInvoiceRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "E-Invoice Not Found"
                                ));

        return convertToDTO(eInvoice);
    }


    public EInvoiceResponseDTO getEInvoiceByInvoiceId(
            Long invoiceId) {

        EInvoice eInvoice =
                eInvoiceRepository.findByInvoiceId(invoiceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "E-Invoice Not Found for this invoice"
                                ));

        return convertToDTO(eInvoice);
    }


    public List<EInvoiceResponseDTO> getAllEInvoices() {

        return eInvoiceRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    @Transactional
    public EInvoiceResponseDTO cancelIRN(
            Long eInvoiceId,
            String reason,
            String remarks) {

        EInvoice eInvoice =
                eInvoiceRepository.findById(eInvoiceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "E-Invoice Not Found"
                                ));

        // Only GENERATED IRNs can be cancelled
        if (eInvoice.getStatus() != EInvoiceStatus.GENERATED) {

            throw new IRNCancellationException(
                    "Only a generated IRN can be cancelled"
            );
        }

        LocalDateTime generatedAt =
                eInvoice.getIrnGeneratedAt();

        if (generatedAt == null) {

            throw new IRNCancellationException(
                    "IRN generation time is not available"
            );
        }

        long hours =
                Duration.between(
                        generatedAt,
                        LocalDateTime.now()
                ).toHours();

        // IRN cancellation allowed only within 24 hours
        if (hours >= 24) {

            throw new IRNCancellationException(
                    "IRN cancellation is allowed only within 24 hours"
            );
        }

        try {

            // External provider cancellation
            eInvoiceProvider.cancelIRN(
                    eInvoice.getIrn(),
                    reason,
                    remarks
            );

        } catch (Exception ex) {

            throw new ExternalIntegrationException(
                    "E-Invoice provider cancellation failed",
                    ex
            );
        }

        eInvoice.setStatus(
                EInvoiceStatus.CANCELLED
        );

        eInvoice.setIrnCancelledAt(
                LocalDateTime.now()
        );

        eInvoice.setCancellationReason(
                reason
        );

        eInvoice.setCancellationRemarks(
                remarks
        );

        EInvoice updatedEInvoice =
                eInvoiceRepository.save(eInvoice);

        return convertToDTO(updatedEInvoice);
    }


    private EInvoiceResponseDTO convertToDTO(
            EInvoice eInvoice) {

        EInvoiceResponseDTO dto =
                new EInvoiceResponseDTO();

        dto.setId(
                eInvoice.getId()
        );

        if (eInvoice.getInvoice() != null) {

            dto.setInvoiceId(
                    eInvoice.getInvoice().getId()
            );

            dto.setInvoiceNumber(
                    eInvoice.getInvoice().getInvoiceNumber()
            );
        }

        dto.setIrn(
                eInvoice.getIrn()
        );

        dto.setAcknowledgementNumber(
                eInvoice.getAcknowledgementNumber()
        );

        dto.setAcknowledgementDate(
                eInvoice.getAcknowledgementDate()
        );

        dto.setIrnGeneratedAt(
                eInvoice.getIrnGeneratedAt()
        );

        dto.setIrnCancelledAt(
                eInvoice.getIrnCancelledAt()
        );

        dto.setStatus(
                eInvoice.getStatus()
        );

        dto.setCancellationReason(
                eInvoice.getCancellationReason()
        );

        dto.setCancellationRemarks(
                eInvoice.getCancellationRemarks()
        );

        return dto;
    }
}

