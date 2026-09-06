package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.VanTripRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.VanTripResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.*;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.BeatRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.DealerRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.SalespersonRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.VanTripRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VanTripService {

    private final VanTripRepository vanTripRepository;
    private final SalespersonRepository salespersonRepository;
    private final BeatRepository beatRepository;
    private final DealerRepository dealerRepository;

    public VanTripService(
            VanTripRepository vanTripRepository,
            SalespersonRepository salespersonRepository,
            BeatRepository beatRepository,
            DealerRepository dealerRepository) {

        this.vanTripRepository = vanTripRepository;
        this.salespersonRepository = salespersonRepository;
        this.beatRepository = beatRepository;
        this.dealerRepository = dealerRepository;
    }

    public VanTripResponseDTO addVanTrip(VanTripRequestDTO dto) {

        Salesperson salesperson = salespersonRepository
                .findById(dto.getSalespersonId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Salesperson not found with id: "
                                + dto.getSalespersonId()
                ));

        if (!salesperson.getActive()) {
            throw new IllegalArgumentException(
                    "Cannot assign van trip to inactive salesperson"
            );
        }

        VanTrip vanTrip = new VanTrip();

        vanTrip.setTripDate(dto.getTripDate());
        vanTrip.setSalesperson(salesperson);
        vanTrip.setVehicleNumber(dto.getVehicleNumber());
        vanTrip.setStatus(dto.getStatus());

        return convertToDTO(vanTripRepository.save(vanTrip));
    }
    public VanTripResponseDTO updateStatus(
            Long id,
            VanTripStatus newStatus) {

        VanTrip vanTrip = vanTripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Van trip not found with id: " + id
                ));

        VanTripStatus currentStatus = vanTrip.getStatus();

        if (currentStatus == VanTripStatus.COMPLETED) {
            throw new IllegalArgumentException(
                    "Completed van trip cannot be changed"
            );
        }

        if (currentStatus == VanTripStatus.CANCELLED) {
            throw new IllegalArgumentException(
                    "Cancelled van trip cannot be changed"
            );
        }

        boolean validTransition =
                (currentStatus == VanTripStatus.PLANNED
                        && (newStatus == VanTripStatus.STARTED
                        || newStatus == VanTripStatus.CANCELLED))
                        ||
                        (currentStatus == VanTripStatus.STARTED
                                && (newStatus == VanTripStatus.COMPLETED
                                || newStatus == VanTripStatus.CANCELLED));

        if (!validTransition) {
            throw new IllegalArgumentException(
                    "Invalid van trip status transition from "
                            + currentStatus
                            + " to "
                            + newStatus
            );
        }

        vanTrip.setStatus(newStatus);

        return convertToDTO(
                vanTripRepository.save(vanTrip)
        );
    }

    public List<VanTripResponseDTO> getAllVanTrips() {

        return vanTripRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public VanTripResponseDTO getVanTripById(Long id) {

        VanTrip vanTrip = vanTripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Van trip not found with id: " + id
                ));

        return convertToDTO(vanTrip);
    }

    public List<VanTripResponseDTO> getTripsBySalesperson(
            Long salespersonId) {

        if (!salespersonRepository.existsById(salespersonId)) {
            throw new ResourceNotFoundException(
                    "Salesperson not found with id: " + salespersonId
            );
        }

        return vanTripRepository.findBySalespersonId(salespersonId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public List<VanTripResponseDTO> getTripsByStatus(
            com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTripStatus status) {

        return vanTripRepository.findByStatus(status)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public VanTripResponseDTO updateVanTrip(
            Long id,
            VanTripRequestDTO dto) {

        VanTrip vanTrip = vanTripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Van trip not found with id: " + id
                ));

        Salesperson salesperson = salespersonRepository
                .findById(dto.getSalespersonId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Salesperson not found with id: "
                                + dto.getSalespersonId()
                ));

        if (!salesperson.getActive()) {
            throw new IllegalArgumentException(
                    "Cannot assign van trip to inactive salesperson"
            );
        }

        vanTrip.setTripDate(dto.getTripDate());
        vanTrip.setSalesperson(salesperson);
        vanTrip.setVehicleNumber(dto.getVehicleNumber());
        vanTrip.setStatus(dto.getStatus());

        return convertToDTO(vanTripRepository.save(vanTrip));
    }

    public void deleteVanTrip(Long id) {

        if (!vanTripRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Van trip not found with id: " + id
            );
        }

        vanTripRepository.deleteById(id);
    }
    public VanTripResponseDTO assignBeats(
            Long vanTripId,
            List<Long> beatIds) {

        VanTrip vanTrip = vanTripRepository.findById(vanTripId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Van trip not found with id: " + vanTripId
                ));

        List<Beat> beats = beatRepository.findAllById(beatIds);

        if (beats.size() != beatIds.size()) {
            throw new ResourceNotFoundException(
                    "One or more beats not found"
            );
        }

        for (Beat beat : beats) {

            if (beat.getStatus() != BeatStatus.ACTIVE) {
                throw new IllegalArgumentException(
                        "Cannot assign inactive beat: "
                                + beat.getId()
                );
            }

            if (beat.getSalesperson() == null
                    || !beat.getSalesperson().getId()
                    .equals(vanTrip.getSalesperson().getId())) {

                throw new IllegalArgumentException(
                        "Beat " + beat.getId()
                                + " is not assigned to the van trip salesperson"
                );
            }
        }

        vanTrip.setBeats(beats);

        return convertToDTO(
                vanTripRepository.save(vanTrip)
        );
    }
    public VanTripResponseDTO assignDealers(
            Long vanTripId,
            List<Long> dealerIds) {

        VanTrip vanTrip = vanTripRepository.findById(vanTripId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Van trip not found with id: " + vanTripId
                ));

        List<Dealer> dealers = dealerRepository.findAllById(dealerIds);

        if (dealers.size() != dealerIds.size()) {
            throw new ResourceNotFoundException(
                    "One or more dealers not found"
            );
        }

        for (Dealer dealer : dealers) {

            if (dealer.getSalesperson() == null
                    || !dealer.getSalesperson().getId()
                    .equals(vanTrip.getSalesperson().getId())) {

                throw new IllegalArgumentException(
                        "Dealer " + dealer.getId()
                                + " is not assigned to the van trip salesperson"
                );
            }
        }

        vanTrip.setDealers(dealers);

        return convertToDTO(
                vanTripRepository.save(vanTrip)
        );
    }

    private VanTripResponseDTO convertToDTO(VanTrip vanTrip) {

        VanTripResponseDTO dto = new VanTripResponseDTO();

        dto.setId(vanTrip.getId());
        dto.setTripDate(vanTrip.getTripDate());
        dto.setVehicleNumber(vanTrip.getVehicleNumber());
        dto.setStatus(vanTrip.getStatus());

        if (vanTrip.getSalesperson() != null) {
            dto.setSalespersonId(
                    vanTrip.getSalesperson().getId()
            );

            dto.setSalespersonName(
                    vanTrip.getSalesperson().getName()
            );
        }
        dto.setBeatIds(
                vanTrip.getBeats()
                        .stream()
                        .map(Beat::getId)
                        .toList()
        );

        dto.setBeatNames(
                vanTrip.getBeats()
                        .stream()
                        .map(Beat::getBeatName)
                        .toList()
        );
        dto.setDealerIds(
                vanTrip.getDealers()
                        .stream()
                        .map(Dealer::getId)
                        .toList()
        );

        dto.setDealerNames(
                vanTrip.getDealers()
                        .stream()
                        .map(Dealer::getDealerName)
                        .toList()
        );
        return dto;
    }
}