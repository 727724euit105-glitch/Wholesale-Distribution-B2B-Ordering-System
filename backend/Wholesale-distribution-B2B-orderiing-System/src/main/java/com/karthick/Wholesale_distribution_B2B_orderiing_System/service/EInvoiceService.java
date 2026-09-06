package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EInvoiceResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoice;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoiceStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Invoice;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.InvoiceStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.IRNCancellationException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.IRNGenerationFailedException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.EInvoiceRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class EInvoiceService {

    @Autowired
    private EInvoiceRepository eInvoiceRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;


    @Transactional
    public EInvoiceResponseDTO generateIRN(Long invoiceId) {

        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Invoice Not Found"));

        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new IRNGenerationFailedException(
                    "Cannot generate IRN for a cancelled invoice"
            );
        }

        if (eInvoiceRepository.findByInvoiceId(invoiceId).isPresent()) {
            throw new IRNGenerationFailedException(
                    "E-Invoice already exists for this invoice"
            );
        }

        try {

            String irn = generateSimulatedIRN(invoice);

            EInvoice eInvoice = new EInvoice();

            eInvoice.setInvoice(invoice);
            eInvoice.setIrn(irn);

            eInvoice.setAcknowledgementNumber(
                    "ACK-" + invoice.getId()
            );

            LocalDateTime now = LocalDateTime.now();

            eInvoice.setAcknowledgementDate(now);
            eInvoice.setIrnGeneratedAt(now);
            eInvoice.setStatus(EInvoiceStatus.GENERATED);

            EInvoice savedEInvoice =
                    eInvoiceRepository.save(eInvoice);

            return convertToDTO(savedEInvoice);

        } catch (Exception ex) {

            if (ex instanceof IRNGenerationFailedException) {
                throw ex;
            }

            throw new IRNGenerationFailedException(
                    "Failed to generate IRN"
            );
        }
    }


    private String generateSimulatedIRN(Invoice invoice) {

        String source =
                invoice.getInvoiceNumber()
                        + "-"
                        + invoice.getId()
                        + "-"
                        + invoice.getTotalAmount()
                        + "-"
                        + invoice.getInvoiceDate();

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash =
                    digest.digest(
                            source.getBytes(StandardCharsets.UTF_8)
                    );

            StringBuilder hexString =
                    new StringBuilder();

            for (byte b : hash) {

                String hex =
                        Integer.toHexString(0xff & b);

                if (hex.length() == 1) {
                    hexString.append('0');
                }

                hexString.append(hex);
            }

            return hexString.toString();

        } catch (NoSuchAlgorithmException ex) {

            throw new IRNGenerationFailedException(
                    "Unable to generate IRN hash"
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

        if (hours >= 24) {

            throw new IRNCancellationException(
                    "IRN cancellation is allowed only within 24 hours"
            );
        }

        eInvoice.setStatus(EInvoiceStatus.CANCELLED);
        eInvoice.setIrnCancelledAt(LocalDateTime.now());
        eInvoice.setCancellationReason(reason);
        eInvoice.setCancellationRemarks(remarks);

        EInvoice updatedEInvoice =
                eInvoiceRepository.save(eInvoice);

        return convertToDTO(updatedEInvoice);
    }


    private EInvoiceResponseDTO convertToDTO(
            EInvoice eInvoice) {

        EInvoiceResponseDTO dto =
                new EInvoiceResponseDTO();

        dto.setId(eInvoice.getId());

        if (eInvoice.getInvoice() != null) {

            dto.setInvoiceId(
                    eInvoice.getInvoice().getId()
            );

            dto.setInvoiceNumber(
                    eInvoice.getInvoice().getInvoiceNumber()
            );
        }

        dto.setIrn(eInvoice.getIrn());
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

        dto.setStatus(eInvoice.getStatus());

        dto.setCancellationReason(
                eInvoice.getCancellationReason()
        );

        dto.setCancellationRemarks(
                eInvoice.getCancellationRemarks()
        );

        return dto;
    }
}