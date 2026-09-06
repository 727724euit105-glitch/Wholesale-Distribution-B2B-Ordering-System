package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.*;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Dealer;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Salesperson;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTripStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.BeatRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.SalespersonRepository;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.VanTripRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SalespersonService {

    @Autowired
    private SalespersonRepository salespersonRepository;
    private  DealerRepository dealerRepository;
    private final BeatRepository beatRepository;
    private final VanTripRepository vanTripRepository;

    public SalespersonService(
            SalespersonRepository salespersonRepository,
            DealerRepository dealerRepository,
            BeatRepository beatRepository,
            VanTripRepository vanTripRepository) {

        this.salespersonRepository = salespersonRepository;
        this.dealerRepository = dealerRepository;
        this.beatRepository = beatRepository;
        this.vanTripRepository = vanTripRepository;
    }
    public SalespersonResponseDTO addSalesperson(
            SalespersonRequestDTO dto) {

        Salesperson salesperson = new Salesperson();

        salesperson.setName(dto.getName());
        salesperson.setMobile(dto.getMobile());
        salesperson.setEmail(dto.getEmail());

        salesperson.setActive(
                dto.getActive() != null
                        ? dto.getActive()
                        : true
        );

        Salesperson saved =
                salespersonRepository.save(salesperson);

        return convertToDTO(saved);
    }
    public List<SalespersonResponseDTO> getActiveSalespersons() {

        return salespersonRepository.findByActive(true)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }
    public SalespersonResponseDTO updateStatus(
            Long id,
            Boolean active) {

        Salesperson salesperson = salespersonRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Salesperson not found with id: " + id
                        ));

        salesperson.setActive(active);

        Salesperson saved = salespersonRepository.save(salesperson);

        return convertToDTO(saved);
    }
    public SalespersonDashboardResponseDTO getDashboard(Long salespersonId) {

        Salesperson salesperson = salespersonRepository.findById(salespersonId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Salesperson not found with id: " + salespersonId
                        ));

        long dealerCount = dealerRepository
                .countBySalespersonId(salespersonId);

        SalespersonDashboardResponseDTO response =
                new SalespersonDashboardResponseDTO();

        response.setSalespersonId(salesperson.getId());
        response.setSalespersonName(salesperson.getName());
        response.setMobile(salesperson.getMobile());
        response.setActive(salesperson.getActive());
        response.setDealerCount(dealerCount);

        return response;
    }
    public List<SalespersonResponseDTO> getAllSalespersons() {

        return salespersonRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    public SalespersonResponseDTO getSalespersonById(Long id) {

        Salesperson salesperson =
                salespersonRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Salesperson Not Found"
                                ));

        return convertToDTO(salesperson);
    }
    public List<DealerResponseDTO> getAssignedDealers(Long salespersonId) {

        if (!salespersonRepository.existsById(salespersonId)) {
            throw new ResourceNotFoundException(
                    "Salesperson not found with id: " + salespersonId
            );
        }

        return dealerRepository.findBySalespersonId(salespersonId)
                .stream()
                .map(this::convertDealerToDTO)
                .toList();
    }

    public SalespersonResponseDTO updateSalesperson(
            Long id,
            SalespersonRequestDTO dto) {

        Salesperson salesperson =
                salespersonRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Salesperson Not Found"
                                ));

        salesperson.setName(dto.getName());
        salesperson.setMobile(dto.getMobile());
        salesperson.setEmail(dto.getEmail());

        if (dto.getActive() != null) {
            salesperson.setActive(dto.getActive());
        }

        Salesperson updated =
                salespersonRepository.save(salesperson);

        return convertToDTO(updated);
    }


    public void deleteSalesperson(Long id) {

        Salesperson salesperson =
                salespersonRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Salesperson Not Found"
                                ));

        salespersonRepository.delete(salesperson);
    }


    public List<SalespersonResponseDTO> getByActive(
            Boolean active) {

        return salespersonRepository.findByActive(active)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    public List<SalespersonResponseDTO> searchByName(
            String name) {

        return salespersonRepository
                .findByNameContainingIgnoreCase(name)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }
    public SalespersonTripDashboardResponseDTO getTripDashboard(
            Long salespersonId) {

        Salesperson salesperson = salespersonRepository
                .findById(salespersonId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Salesperson not found with id: "
                                + salespersonId
                ));

        long dealerCount =
                dealerRepository.countBySalespersonId(salespersonId);

        long beatCount =
                beatRepository.countBySalespersonId(salespersonId);

        long vanTripCount =
                vanTripRepository.countBySalespersonId(salespersonId);

        long plannedTripCount =
                vanTripRepository.countBySalespersonIdAndStatus(
                        salespersonId,
                        VanTripStatus.PLANNED
                );

        long startedTripCount =
                vanTripRepository.countBySalespersonIdAndStatus(
                        salespersonId,
                        VanTripStatus.STARTED
                );

        long completedTripCount =
                vanTripRepository.countBySalespersonIdAndStatus(
                        salespersonId,
                        VanTripStatus.COMPLETED
                );

        long cancelledTripCount =
                vanTripRepository.countBySalespersonIdAndStatus(
                        salespersonId,
                        VanTripStatus.CANCELLED
                );

        SalespersonTripDashboardResponseDTO response =
                new SalespersonTripDashboardResponseDTO();

        response.setSalespersonId(salesperson.getId());
        response.setSalespersonName(salesperson.getName());
        response.setMobile(salesperson.getMobile());
        response.setActive(salesperson.getActive());

        response.setDealerCount(dealerCount);
        response.setBeatCount(beatCount);
        response.setVanTripCount(vanTripCount);

        response.setPlannedTripCount(plannedTripCount);
        response.setStartedTripCount(startedTripCount);
        response.setCompletedTripCount(completedTripCount);
        response.setCancelledTripCount(cancelledTripCount);

        return response;
    }
    private SalespersonResponseDTO convertToDTO(
            Salesperson salesperson) {

        SalespersonResponseDTO dto =
                new SalespersonResponseDTO();

        dto.setId(salesperson.getId());
        dto.setName(salesperson.getName());
        dto.setMobile(salesperson.getMobile());
        dto.setEmail(salesperson.getEmail());
        dto.setActive(salesperson.getActive());

        return dto;
    }
    private DealerResponseDTO convertDealerToDTO(Dealer dealer) {

        DealerResponseDTO dto = new DealerResponseDTO();

        dto.setId(dealer.getId());
        dto.setDealerName(dealer.getDealerName());
        dto.setShopName(dealer.getShopName());
        dto.setMobile(dealer.getMobile());
        dto.setEmail(dealer.getEmail());
        dto.setGstNumber(dealer.getGstNumber());
        dto.setAddress(dealer.getAddress());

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