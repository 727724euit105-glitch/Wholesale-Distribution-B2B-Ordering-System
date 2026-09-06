package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTrip;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTripStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface VanTripRepository extends JpaRepository<VanTrip, Long> {

    List<VanTrip> findBySalespersonId(Long salespersonId);

    List<VanTrip> findByTripDate(LocalDate tripDate);

    List<VanTrip> findByStatus(VanTripStatus status);
    long countBySalespersonId(Long salespersonId);

    long countBySalespersonIdAndStatus(
            Long salespersonId,
            VanTripStatus status
    );
}