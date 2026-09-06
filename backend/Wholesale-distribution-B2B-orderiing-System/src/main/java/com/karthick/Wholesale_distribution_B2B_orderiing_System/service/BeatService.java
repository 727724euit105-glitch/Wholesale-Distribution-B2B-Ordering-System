package com.karthick.Wholesale_distribution_B2B_orderiing_System.service;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.BeatRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.BeatResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Beat;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.Salesperson;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.BeatRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.repository.SalespersonRepository;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BeatService {

    private final BeatRepository beatRepository;
    private final SalespersonRepository salespersonRepository;

    public BeatService(
            BeatRepository beatRepository,
            SalespersonRepository salespersonRepository) {

        this.beatRepository = beatRepository;
        this.salespersonRepository = salespersonRepository;
    }

    public BeatResponseDTO addBeat(BeatRequestDTO dto) {

        Salesperson salesperson = salespersonRepository
                .findById(dto.getSalespersonId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Salesperson not found with id: "
                                + dto.getSalespersonId()
                ));

        if (!salesperson.getActive()) {
            throw new IllegalArgumentException(
                    "Cannot assign beat to inactive salesperson"
            );
        }

        Beat beat = new Beat();

        beat.setBeatName(dto.getBeatName());
        beat.setArea(dto.getArea());
        beat.setSalesperson(salesperson);
        beat.setStatus(dto.getStatus());

        return convertToDTO(
                beatRepository.save(beat)
        );
    }

    public List<BeatResponseDTO> getAllBeats() {

        return beatRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public BeatResponseDTO getBeatById(Long id) {

        Beat beat = beatRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Beat not found with id: " + id
                ));

        return convertToDTO(beat);
    }

    public List<BeatResponseDTO> getBeatsBySalesperson(
            Long salespersonId) {

        if (!salespersonRepository.existsById(salespersonId)) {
            throw new ResourceNotFoundException(
                    "Salesperson not found with id: " + salespersonId
            );
        }

        return beatRepository.findBySalespersonId(salespersonId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public List<BeatResponseDTO> getBeatsByStatus(
            com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.BeatStatus status) {

        return beatRepository.findByStatus(status)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public List<BeatResponseDTO> getBeatsByArea(String area) {

        return beatRepository.findByAreaContainingIgnoreCase(area)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public BeatResponseDTO updateBeat(
            Long id,
            BeatRequestDTO dto) {

        Beat beat = beatRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Beat not found with id: " + id
                ));

        Salesperson salesperson = salespersonRepository
                .findById(dto.getSalespersonId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Salesperson not found with id: "
                                + dto.getSalespersonId()
                ));

        if (!salesperson.getActive()) {
            throw new IllegalArgumentException(
                    "Cannot assign beat to inactive salesperson"
            );
        }

        beat.setBeatName(dto.getBeatName());
        beat.setArea(dto.getArea());
        beat.setSalesperson(salesperson);
        beat.setStatus(dto.getStatus());

        return convertToDTO(
                beatRepository.save(beat)
        );
    }

    public void deleteBeat(Long id) {

        if (!beatRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Beat not found with id: " + id
            );
        }

        beatRepository.deleteById(id);
    }

    private BeatResponseDTO convertToDTO(Beat beat) {

        BeatResponseDTO dto = new BeatResponseDTO();

        dto.setId(beat.getId());
        dto.setBeatName(beat.getBeatName());
        dto.setArea(beat.getArea());
        dto.setStatus(beat.getStatus());

        if (beat.getSalesperson() != null) {
            dto.setSalespersonId(
                    beat.getSalesperson().getId()
            );

            dto.setSalespersonName(
                    beat.getSalesperson().getName()
            );
        }

        return dto;
    }
}