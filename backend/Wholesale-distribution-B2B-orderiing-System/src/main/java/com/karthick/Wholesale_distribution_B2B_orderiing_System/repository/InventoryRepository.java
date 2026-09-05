package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public interface InventoryRepository extends JpaRepository<Inventory,Long> {
    List<Inventory> findByStockStatus(String stockStatus);
    Optional<Inventory> findByProductId(Long productId);
}
