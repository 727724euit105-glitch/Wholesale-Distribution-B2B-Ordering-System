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
import java.util.Optional;
import java.time.LocalDate;
import java.util.List;

@Service
public class SchemeService {

    @Autowired
    private SchemeRepository schemeRepository;

    @Autowired
    private ProductRepository productRepository;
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
        scheme.setSchemeName(dto.getSchemeName());
        scheme.setProduct(product);
        scheme.setMinimumQuantity(
                dto.getMinimumQuantity());
        scheme.setDiscountPercentage(
                dto.getDiscountPercentage());
        scheme.setBudget(dto.getBudget());
        scheme.setUsedBudget(0.0);
        scheme.setStartDate(dto.getStartDate());
        scheme.setEndDate(dto.getEndDate());
        scheme.setActive(
                dto.getActive() != null
                        ? dto.getActive()
                        : true
        );
        Scheme savedScheme =
                schemeRepository.save(scheme);

        return convertToDTO(savedScheme);
    }
    public Double calculateDiscount(
            Product product,
            Integer quantity,
            Double grossSubtotal) {
        Optional<Scheme> optionalScheme =
                schemeRepository.findByProductIdAndActiveTrue(product.getId());
        if (optionalScheme.isEmpty()) {
            return 0.0;
        }
        Scheme scheme = optionalScheme.get();
        if (!isSchemeValid(scheme)) {

            throw new SchemeExpiredException(
                    "Scheme is expired, not started, or inactive"
            );
        }
        if (quantity < scheme.getMinimumQuantity()) {
            return 0.0;
        }
        Double discountAmount =
                grossSubtotal * scheme.getDiscountPercentage() / 100.0;
        Double remainingBudget =
                scheme.getBudget() - scheme.getUsedBudget();
        if (remainingBudget <= 0) {
            throw new SchemeBudgetExhaustedException(
                    "Scheme budget exhausted"
            );
        }
        if (discountAmount > remainingBudget) {
            throw new SchemeBudgetExhaustedException(
                    "Scheme budget exhausted. Remaining budget: "
                            + remainingBudget
            );
        }
        return discountAmount;
    }
    public List<SchemeResponseDTO> getAllSchemes() {

        return schemeRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }
    public SchemeResponseDTO getSchemeById(Long id) {

        Scheme scheme =
                schemeRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Scheme Not Found"));

        return convertToDTO(scheme);
    }
    public void deleteScheme(Long id) {

        Scheme scheme =
                schemeRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Scheme Not Found"));

        schemeRepository.delete(scheme);
    }
    public List<SchemeResponseDTO> getSchemesByProduct(
            Long productId) {

        return schemeRepository
                .findByProductId(productId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }
    @Transactional
    public void consumeBudget(Product product, Double discountAmount) {

        if (discountAmount == null || discountAmount <= 0) {
            return;
        }

        Scheme scheme = schemeRepository
                .findByProductIdAndActiveTrue(product.getId())
                .orElseThrow(() ->
                        new SchemeBudgetExhaustedException(
                                "No active scheme available"
                        ));

        Double currentUsedBudget =
                scheme.getUsedBudget() == null
                        ? 0.0
                        : scheme.getUsedBudget();

        Double budget =
                scheme.getBudget() == null
                        ? 0.0
                        : scheme.getBudget();

        Double newUsedBudget =
                currentUsedBudget + discountAmount;

        if (newUsedBudget > budget) {

            throw new SchemeBudgetExhaustedException(
                    "Scheme budget exceeded. Remaining budget: "
                            + Math.max(budget - currentUsedBudget, 0.0)
            );
        }

        scheme.setUsedBudget(newUsedBudget);

        schemeRepository.save(scheme);
    }
    @Transactional
    public void restoreBudget(Product product, Double discountAmount) {

        if (discountAmount == null || discountAmount <= 0) {
            return;
        }

        Optional<Scheme> optionalScheme =
                schemeRepository.findByProductIdAndActiveTrue(product.getId());

        if (optionalScheme.isEmpty()) {
            return;
        }

        Scheme scheme = optionalScheme.get();

        Double currentUsedBudget =
                scheme.getUsedBudget() == null
                        ? 0.0
                        : scheme.getUsedBudget();

        Double newUsedBudget =
                currentUsedBudget - discountAmount;

        scheme.setUsedBudget(Math.max(newUsedBudget, 0.0));

        schemeRepository.save(scheme);
    }
    public SchemeResponseDTO updateSchemeStatus(Long id, Boolean active) {

        Scheme scheme = schemeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Scheme Not Found"));

        scheme.setActive(active);

        Scheme updatedScheme = schemeRepository.save(scheme);

        return convertToDTO(updatedScheme);
    }
    private boolean isSchemeValid(Scheme scheme) {

        if (!Boolean.TRUE.equals(scheme.getActive())) {
            return false;
        }

        LocalDate today = LocalDate.now();

        return !today.isBefore(scheme.getStartDate())
                && !today.isAfter(scheme.getEndDate());
    }
    private SchemeResponseDTO convertToDTO(
            Scheme scheme) {

        SchemeResponseDTO dto =
                new SchemeResponseDTO();

        dto.setId(scheme.getId());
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