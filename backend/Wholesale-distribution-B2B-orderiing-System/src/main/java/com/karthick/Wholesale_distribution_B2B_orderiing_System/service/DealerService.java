package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.DealerRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.DealerResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Salesperson;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.User;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.SalespersonRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class DealerService {

    @Autowired
    private DealerRepository dealerRepository;

    @Autowired
    private SalespersonRepository salespersonRepository;

    @Autowired
    private UserRepository userRepository;


    // =====================================================
    // ADMIN
    // =====================================================

    public void addDealer(DealerRequestDTO dto) {

        Dealer dealer = convertToEntity(dto);

        dealerRepository.save(dealer);
    }


    // =====================================================
    // ADMIN + SALESPERSON
    // =====================================================

    public Page<DealerResponseDTO> getAllDealers(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort;

        if (direction.equalsIgnoreCase("desc")) {

            sort = Sort.by(sortBy).descending();

        } else {

            sort = Sort.by(sortBy).ascending();
        }

        Pageable pageable =
                PageRequest.of(page, size, sort);

        Page<Dealer> dealerPage =
                dealerRepository.findAll(pageable);

        return dealerPage.map(this::convertToDTO);
    }


    public List<DealerResponseDTO> getDealerByName(
            String keyword) {

        List<Dealer> dealers =
                dealerRepository
                        .findByDealerNameContainingIgnoreCase(keyword);

        List<DealerResponseDTO> responseList =
                new ArrayList<>();

        for (Dealer dealer : dealers) {

            responseList.add(
                    convertToDTO(dealer)
            );
        }

        return responseList;
    }


    public List<DealerResponseDTO> getDealersBySalesperson(
            Long salespersonId) {

        if (!salespersonRepository.existsById(salespersonId)) {

            throw new ResourceNotFoundException(
                    "Salesperson not found with id: "
                            + salespersonId
            );
        }

        return dealerRepository
                .findBySalespersonId(salespersonId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    // =====================================================
    // ADMIN + SALESPERSON + DEALER
    // =====================================================

    public DealerResponseDTO getDealerById(Long id) {

        Optional<Dealer> optionalDealer =
                dealerRepository.findById(id);

        if (optionalDealer.isPresent()) {

            Dealer dealer = optionalDealer.get();

            return convertToDTO(dealer);

        } else {

            throw new ResourceNotFoundException(
                    "Dealer Not Found"
            );
        }
    }


    // =====================================================
    // DEALER'S OWN ACCOUNT
    // =====================================================

    public DealerResponseDTO getMyDealer() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new IllegalStateException(
                    "User is not authenticated"
            );
        }

        String username =
                authentication.getName();

        User user =
                userRepository
                        .findByUsername(username)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "User not found: "
                                                + username
                                )
                        );

        Dealer dealer = user.getDealer();

        if (dealer == null) {

            throw new ResourceNotFoundException(
                    "No dealer account is linked to user: "
                            + username
            );
        }

        return convertToDTO(dealer);
    }


    // =====================================================
    // ADMIN
    // =====================================================

    public void updateDealer(
            Long id,
            DealerRequestDTO dto) {

        Optional<Dealer> optionalDealer =
                dealerRepository.findById(id);

        if (optionalDealer.isPresent()) {

            Dealer dealer =
                    optionalDealer.get();

            dealer.setDealerName(
                    dto.getDealerName()
            );

            dealer.setShopName(
                    dto.getShopName()
            );

            dealer.setMobile(
                    dto.getMobile()
            );

            dealer.setEmail(
                    dto.getEmail()
            );

            dealer.setGstNumber(
                    dto.getGstNumber()
            );

            dealer.setAddress(
                    dto.getAddress()
            );

            dealer.setCreditLimit(
                    dto.getCreditLimit()
            );

            dealerRepository.save(dealer);

        } else {

            throw new ResourceNotFoundException(
                    "Dealer Not Found"
            );
        }
    }


    public DealerResponseDTO assignSalesperson(
            Long dealerId,
            Long salespersonId) {

        Dealer dealer =
                dealerRepository
                        .findById(dealerId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Dealer not found with id: "
                                                + dealerId
                                )
                        );

        Salesperson salesperson =
                salespersonRepository
                        .findById(salespersonId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Salesperson not found with id: "
                                                + salespersonId
                                )
                        );

        if (!salesperson.getActive()) {

            throw new IllegalArgumentException(
                    "Cannot assign inactive salesperson"
            );
        }

        dealer.setSalesperson(salesperson);

        Dealer savedDealer =
                dealerRepository.save(dealer);

        return convertToDTO(savedDealer);
    }


    public void deleteDealer(Long id) {

        Optional<Dealer> dealer =
                dealerRepository.findById(id);

        if (dealer.isPresent()) {

            dealerRepository.deleteById(id);

        } else {

            throw new ResourceNotFoundException(
                    "Dealer Not Found"
            );
        }
    }


    // =====================================================
    // CONVERSION METHODS
    // =====================================================

    private Dealer convertToEntity(
            DealerRequestDTO dto) {

        Dealer dealer =
                new Dealer();

        dealer.setDealerName(
                dto.getDealerName()
        );

        dealer.setShopName(
                dto.getShopName()
        );

        dealer.setMobile(
                dto.getMobile()
        );

        dealer.setEmail(
                dto.getEmail()
        );

        dealer.setGstNumber(
                dto.getGstNumber()
        );

        dealer.setAddress(
                dto.getAddress()
        );

        dealer.setCreditLimit(
                dto.getCreditLimit()
        );

        dealer.setOutstandingAmount(
                BigDecimal.ZERO
        );


        if (dto.getSalespersonId() != null) {

            Salesperson salesperson =
                    salespersonRepository
                            .findById(
                                    dto.getSalespersonId()
                            )
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Salesperson not found with id: "
                                                    + dto.getSalespersonId()
                                    )
                            );

            if (!salesperson.getActive()) {

                throw new IllegalArgumentException(
                        "Cannot assign inactive salesperson"
                );
            }

            dealer.setSalesperson(
                    salesperson
            );
        }

        return dealer;
    }


    private DealerResponseDTO convertToDTO(
            Dealer dealer) {

        DealerResponseDTO dto =
                new DealerResponseDTO();

        dto.setId(
                dealer.getId()
        );

        dto.setDealerName(
                dealer.getDealerName()
        );

        dto.setShopName(
                dealer.getShopName()
        );

        dto.setMobile(
                dealer.getMobile()
        );

        dto.setEmail(
                dealer.getEmail()
        );

        dto.setGstNumber(
                dealer.getGstNumber()
        );

        dto.setAddress(
                dealer.getAddress()
        );

        dto.setCreditLimit(
                dealer.getCreditLimit()
        );

        dto.setOutstandingAmount(
                dealer.getOutstandingAmount()
        );


        if (dealer.getSalesperson() != null) {

            dto.setSalespersonId(
                    dealer.getSalesperson().getId()
            );

            dto.setSalespersonName(
                    dealer.getSalesperson().getName()
            );
        }

        return dto;
    }
}