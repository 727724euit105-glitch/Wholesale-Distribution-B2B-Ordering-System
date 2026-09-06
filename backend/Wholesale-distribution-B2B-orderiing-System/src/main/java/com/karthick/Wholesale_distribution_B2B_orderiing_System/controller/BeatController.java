package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.BeatRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.BeatResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.BeatStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.BeatService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/beats")
public class BeatController {

    private final BeatService beatService;

    public BeatController(BeatService beatService) {
        this.beatService = beatService;
    }

    @PostMapping
    public ResponseEntity<BeatResponseDTO> addBeat(
            @Valid @RequestBody BeatRequestDTO request) {

        return ResponseEntity.ok(
                beatService.addBeat(request)
        );
    }

    @GetMapping
    public ResponseEntity<List<BeatResponseDTO>> getAllBeats() {

        return ResponseEntity.ok(
                beatService.getAllBeats()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<BeatResponseDTO> getBeatById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                beatService.getBeatById(id)
        );
    }

    @GetMapping("/salesperson/{salespersonId}")
    public ResponseEntity<List<BeatResponseDTO>> getBeatsBySalesperson(
            @PathVariable Long salespersonId) {

        return ResponseEntity.ok(
                beatService.getBeatsBySalesperson(salespersonId)
        );
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<BeatResponseDTO>> getBeatsByStatus(
            @PathVariable BeatStatus status) {

        return ResponseEntity.ok(
                beatService.getBeatsByStatus(status)
        );
    }

    @GetMapping("/area")
    public ResponseEntity<List<BeatResponseDTO>> getBeatsByArea(
            @RequestParam String area) {

        return ResponseEntity.ok(
                beatService.getBeatsByArea(area)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<BeatResponseDTO> updateBeat(
            @PathVariable Long id,
            @Valid @RequestBody BeatRequestDTO request) {

        return ResponseEntity.ok(
                beatService.updateBeat(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBeat(
            @PathVariable Long id) {

        beatService.deleteBeat(id);

        return ResponseEntity.noContent().build();
    }
}