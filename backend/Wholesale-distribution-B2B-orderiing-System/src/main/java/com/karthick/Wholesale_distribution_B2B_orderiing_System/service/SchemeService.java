package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.SchemeRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.SchemeResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Product;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Scheme;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ProductNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.SchemeBudgetExhaustedException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.SchemeExpiredException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.ProductRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.SchemeRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class SchemeService {

    @Autowired
    private SchemeRepository schemeRepository;

    @Autowired
    private ProductRepository productRepository;


    // =========================================================
    // ADD SCHEME
    // =========================================================

    public SchemeResponseDTO addScheme(
            SchemeRequestDTO dto) {

        if (dto.getEndDate()
                .isBefore(dto.getStartDate())) {

            throw new IllegalArgumentException(
                    "End date cannot be before start date");
        }

        Product product =
                productRepository.findById(
                                dto.getProductId())
                        .orElseThrow(() ->
                                new ProductNotFoundException(
                                        "Product Not Found"));

        Scheme scheme = new Scheme();

        scheme.setSchemeName(
                dto.getSchemeName());

        scheme.setProduct(product);

        scheme.setMinimumQuantity(
                dto.getMinimumQuantity());

        scheme.setDiscountPercentage(
                dto.getDiscountPercentage());

        scheme.setBudget(
                dto.getBudget());

        scheme.setUsedBudget(
                BigDecimal.ZERO);

        scheme.setStartDate(
                dto.getStartDate());

        scheme.setEndDate(
                dto.getEndDate());

        scheme.setActive(
                dto.getActive() != null
                        ? dto.getActive()
                        : true
        );

        Scheme savedScheme =
                schemeRepository.save(scheme);

        return convertToDTO(savedScheme);
    }


    // =========================================================
    // CALCULATE DISCOUNT
    // =========================================================

    @Transactional
    public BigDecimal calculateDiscount(
            Product product,
            Integer quantity,
            BigDecimal grossSubtotal) {

        Optional<Scheme> optionalScheme =
                schemeRepository
                        .findByProductIdAndActiveTrue(
                                product.getId());

        if (optionalScheme.isEmpty()) {
            return BigDecimal.ZERO;
        }

        Scheme scheme = optionalScheme.get();

        if (!isSchemeValid(scheme)) {

            throw new SchemeExpiredException(
                    "Scheme is expired, not started, or inactive"
            );
        }

        if (quantity < scheme.getMinimumQuantity()) {
            return BigDecimal.ZERO;
        }

        BigDecimal discountPercentage =
                scheme.getDiscountPercentage();

        if (discountPercentage == null) {
            discountPercentage = BigDecimal.ZERO;
        }

        BigDecimal discountAmount =
                grossSubtotal
                        .multiply(discountPercentage)
                        .divide(
                                BigDecimal.valueOf(100),
                                2,
                                RoundingMode.HALF_UP
                        );

        BigDecimal budget =
                scheme.getBudget() != null
                        ? scheme.getBudget()
                        : BigDecimal.ZERO;

        BigDecimal usedBudget =
                scheme.getUsedBudget() != null
                        ? scheme.getUsedBudget()
                        : BigDecimal.ZERO;

        BigDecimal remainingBudget =
                budget.subtract(usedBudget);

        if (remainingBudget.compareTo(BigDecimal.ZERO) <= 0) {

            throw new SchemeBudgetExhaustedException(
                    "Scheme budget exhausted"
            );
        }

        if (discountAmount.compareTo(remainingBudget) > 0) {

            throw new SchemeBudgetExhaustedException(
                    "Scheme budget exhausted. Remaining budget: "
                            + remainingBudget
            );
        }

        return discountAmount;
    }


    // =========================================================
    // GET ALL SCHEMES
    // =========================================================

    public List<SchemeResponseDTO> getAllSchemes() {

        return schemeRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    // =========================================================
    // GET SCHEME BY ID
    // =========================================================

    public SchemeResponseDTO getSchemeById(Long id) {

        Scheme scheme =
                schemeRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Scheme Not Found"));

        return convertToDTO(scheme);
    }


    // =========================================================
    // DELETE SCHEME
    // =========================================================

    public void deleteScheme(Long id) {

        Scheme scheme =
                schemeRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Scheme Not Found"));

        schemeRepository.delete(scheme);
    }


    // =========================================================
    // GET SCHEMES BY PRODUCT
    // =========================================================

    public List<SchemeResponseDTO> getSchemesByProduct(
            Long productId) {

        return schemeRepository
                .findByProductId(productId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    // =========================================================
    // CONSUME BUDGET
    // =========================================================

    @Transactional
    public void consumeBudget(
            Product product,
            BigDecimal discountAmount) {

        if (discountAmount == null
                || discountAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }

        Scheme scheme =
                schemeRepository
                        .findByProductIdAndActiveTrue(
                                product.getId())
                        .orElseThrow(() ->
                                new SchemeBudgetExhaustedException(
                                        "No active scheme available"
                                ));

        BigDecimal currentUsedBudget =
                scheme.getUsedBudget() == null
                        ? BigDecimal.ZERO
                        : scheme.getUsedBudget();

        BigDecimal budget =
                scheme.getBudget() == null
                        ? BigDecimal.ZERO
                        : scheme.getBudget();

        BigDecimal newUsedBudget =
                currentUsedBudget.add(discountAmount);

        if (newUsedBudget.compareTo(budget) > 0) {

            BigDecimal remainingBudget =
                    budget.subtract(currentUsedBudget);

            if (remainingBudget.compareTo(BigDecimal.ZERO) < 0) {
                remainingBudget = BigDecimal.ZERO;
            }

            throw new SchemeBudgetExhaustedException(
                    "Scheme budget exceeded. Remaining budget: "
                            + remainingBudget
            );
        }

        scheme.setUsedBudget(
                newUsedBudget.setScale(
                        2,
                        RoundingMode.HALF_UP
                )
        );

        schemeRepository.save(scheme);
    }
    @Transactional
    public void restoreBudget(
            Product product,
            BigDecimal discountAmount) {

        if (discountAmount == null
                || discountAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }

        Optional<Scheme> optionalScheme =
                schemeRepository
                        .findByProductIdAndActiveTrue(
                                product.getId());

        if (optionalScheme.isEmpty()) {
            return;
        }

        Scheme scheme = optionalScheme.get();

        BigDecimal currentUsedBudget =
                scheme.getUsedBudget() == null
                        ? BigDecimal.ZERO
                        : scheme.getUsedBudget();

        BigDecimal newUsedBudget =
                currentUsedBudget.subtract(discountAmount);

        if (newUsedBudget.compareTo(BigDecimal.ZERO) < 0) {
            newUsedBudget = BigDecimal.ZERO;
        }

        scheme.setUsedBudget(
                newUsedBudget.setScale(
                        2,
                        RoundingMode.HALF_UP
                )
        );

        schemeRepository.save(scheme);
    }


    // =========================================================
    // UPDATE SCHEME STATUS
    // =========================================================

    public SchemeResponseDTO updateSchemeStatus(
            Long id,
            Boolean active) {

        Scheme scheme =
                schemeRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Scheme Not Found"));

        scheme.setActive(active);

        Scheme updatedScheme =
                schemeRepository.save(scheme);

        return convertToDTO(updatedScheme);
    }


    // =========================================================
    // VALIDATE SCHEME
    // =========================================================

    private boolean isSchemeValid(
            Scheme scheme) {

        if (!Boolean.TRUE.equals(
                scheme.getActive())) {
            return false;
        }

        LocalDate today =
                LocalDate.now();

        return !today.isBefore(
                scheme.getStartDate())
                && !today.isAfter(
                scheme.getEndDate());
    }


    // =========================================================
    // CONVERT TO DTO
    // =========================================================

    private SchemeResponseDTO convertToDTO(
            Scheme scheme) {

        SchemeResponseDTO dto =
                new SchemeResponseDTO();

        dto.setId(
                scheme.getId());

        dto.setSchemeName(
                scheme.getSchemeName());

        dto.setProductId(
                scheme.getProduct().getId());

        dto.setProductName(
                scheme.getProduct()
                        .getProductName());

        dto.setMinimumQuantity(
                scheme.getMinimumQuantity());

        dto.setDiscountPercentage(
                scheme.getDiscountPercentage());

        dto.setBudget(
                scheme.getBudget());

        dto.setUsedBudget(
                scheme.getUsedBudget());

        dto.setStartDate(
                scheme.getStartDate());

        dto.setEndDate(
                scheme.getEndDate());

        dto.setActive(
                scheme.getActive());

        return dto;
    }
}