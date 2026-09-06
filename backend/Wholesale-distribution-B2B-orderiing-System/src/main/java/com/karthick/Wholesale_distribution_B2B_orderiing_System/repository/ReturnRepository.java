package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Return;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.ReturnStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReturnRepository extends JpaRepository<Return, Long> {

    List<Return> findByOrderId(Long orderId);

    List<Return> findByStatus(ReturnStatus status);

    List<Return> findByOrderIdAndProductId(Long orderId, Long productId);
}