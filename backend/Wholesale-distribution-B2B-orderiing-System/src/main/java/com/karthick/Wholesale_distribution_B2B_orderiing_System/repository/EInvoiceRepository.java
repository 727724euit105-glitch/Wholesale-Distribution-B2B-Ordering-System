package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EInvoice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EInvoiceRepository
        extends JpaRepository<EInvoice, Long> {

    Optional<EInvoice> findByInvoiceId(Long invoiceId);

    Optional<EInvoice> findByIrn(String irn);
}