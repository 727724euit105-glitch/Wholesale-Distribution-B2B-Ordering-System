package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.EWayBill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EWayBillRepository extends JpaRepository<EWayBill, Long> {

    @Query("SELECT e FROM EWayBill e WHERE e.eInvoice.id = :eInvoiceId")
    Optional<EWayBill> findByEInvoiceId(@Param("eInvoiceId") Long eInvoiceId);
}