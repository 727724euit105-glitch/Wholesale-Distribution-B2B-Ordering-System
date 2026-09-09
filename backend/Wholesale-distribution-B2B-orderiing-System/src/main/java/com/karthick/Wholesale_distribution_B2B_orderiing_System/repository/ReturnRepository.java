package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Return;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReturnRepository extends JpaRepository<Return, Long> {

    List<Return> findByOrderId(Long orderId);

    List<Return> findByOrderIdAndProductId(
            Long orderId,
            Long productId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Return> findById(Long id);
}