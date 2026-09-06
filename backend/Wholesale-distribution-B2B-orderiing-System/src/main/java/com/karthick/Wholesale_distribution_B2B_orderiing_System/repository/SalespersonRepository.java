package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Salesperson;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SalespersonRepository
        extends JpaRepository<Salesperson, Long> {

    Optional<Salesperson> findByMobile(String mobile);

    List<Salesperson> findByActive(Boolean active);

    List<Salesperson> findByNameContainingIgnoreCase(String name);
}