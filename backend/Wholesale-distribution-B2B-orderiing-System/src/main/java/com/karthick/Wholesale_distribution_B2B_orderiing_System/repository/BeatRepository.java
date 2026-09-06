package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Beat;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.BeatStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BeatRepository extends JpaRepository<Beat, Long> {

    List<Beat> findBySalespersonId(Long salespersonId);

    List<Beat> findByStatus(BeatStatus status);

    List<Beat> findByAreaContainingIgnoreCase(String area);
    long countBySalespersonId(Long salespersonId);
}