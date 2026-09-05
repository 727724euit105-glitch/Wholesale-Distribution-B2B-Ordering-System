package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Scheme;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SchemeRepository
        extends JpaRepository<Scheme, Long> {

    List<Scheme> findByProductId(Long productId);

    List<Scheme> findByActiveTrue();

    Optional<Scheme> findByProductIdAndActiveTrue(Long productId);
}