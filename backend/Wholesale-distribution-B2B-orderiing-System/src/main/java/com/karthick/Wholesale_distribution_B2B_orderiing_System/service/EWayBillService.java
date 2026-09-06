package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.EWayBillResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoice;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoiceStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EWayBill;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EWayBillStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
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

        if (eInvoice.getStatus() != EInvoiceStatus.GENERATED) {

            throw new IllegalArgumentException(
                    "E-Way Bill can only be generated for a valid generated E-Invoice"
            );
        }

        if (eWayBillRepository
                .findByEInvoiceId(eInvoiceId)
                .isPresent()) {

            throw new IllegalArgumentException(
                    "E-Way Bill already exists for this E-Invoice"
            );
        }

        EWayBill eWayBill = new EWayBill();

        eWayBill.setEInvoice(eInvoice);

        eWayBill.setEwayBillNumber(
                "EWB-" + System.currentTimeMillis()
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

        eWayBill.setGeneratedAt(
                LocalDateTime.now()
        );

        eWayBill.setStatus(
                EWayBillStatus.GENERATED
        );

        EWayBill saved =
                eWayBillRepository.save(eWayBill);

        return convertToDTO(saved);
    }


    public EWayBillResponseDTO getById(Long id) {

        EWayBill eWayBill =
                eWayBillRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "E-Way Bill Not Found"
                                ));

        return convertToDTO(eWayBill);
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

        return convertToDTO(eWayBill);
    }


    private EWayBillResponseDTO convertToDTO(
            EWayBill eWayBill) {

        EWayBillResponseDTO dto =
                new EWayBillResponseDTO();

        dto.setId(eWayBill.getId());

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