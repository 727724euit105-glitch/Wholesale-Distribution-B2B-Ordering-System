package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Scheme;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface SchemeRepository
        extends JpaRepository<Scheme, Long> {

    List<Scheme> findByProductId(Long productId);

    List<Scheme> findByActiveTrue();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Scheme> findByProductIdAndActiveTrue(Long productId);
}