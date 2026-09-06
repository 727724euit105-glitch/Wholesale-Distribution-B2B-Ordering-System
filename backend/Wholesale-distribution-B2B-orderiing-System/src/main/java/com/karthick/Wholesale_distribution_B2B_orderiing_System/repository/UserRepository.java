package com.karthick.Wholesale_distribution_B2B_orderiing_System.repository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);
}
