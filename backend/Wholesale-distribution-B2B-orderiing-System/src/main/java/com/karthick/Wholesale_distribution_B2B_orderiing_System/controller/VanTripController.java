package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.*;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.entity.VanTripStatus;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.VanTripService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/van-trips")
public class VanTripController {

    private final VanTripService vanTripService;

    public VanTripController(VanTripService vanTripService) {
        this.vanTripService = vanTripService;
    }

    @PostMapping
    public ResponseEntity<VanTripResponseDTO> addVanTrip(
            @Valid @RequestBody VanTripRequestDTO request) {

        return ResponseEntity.ok(
                vanTripService.addVanTrip(request)
        );
    }

    @GetMapping
    public ResponseEntity<List<VanTripResponseDTO>> getAllVanTrips() {

        return ResponseEntity.ok(
                vanTripService.getAllVanTrips()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<VanTripResponseDTO> getVanTripById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                vanTripService.getVanTripById(id)
        );
    }

    @GetMapping("/salesperson/{salespersonId}")
    public ResponseEntity<List<VanTripResponseDTO>> getTripsBySalesperson(
            @PathVariable Long salespersonId) {

        return ResponseEntity.ok(
                vanTripService.getTripsBySalesperson(salespersonId)
        );
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<VanTripResponseDTO>> getTripsByStatus(
            @PathVariable VanTripStatus status) {

        return ResponseEntity.ok(
                vanTripService.getTripsByStatus(status)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<VanTripResponseDTO> updateVanTrip(
            @PathVariable Long id,
            @Valid @RequestBody VanTripRequestDTO request) {

        return ResponseEntity.ok(
                vanTripService.updateVanTrip(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVanTrip(
            @PathVariable Long id) {

        vanTripService.deleteVanTrip(id);

        return ResponseEntity.noContent().build();
    }
    @PutMapping("/{id}/status")
    public ResponseEntity<VanTripResponseDTO> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody VanTripStatusRequestDTO request) {

        return ResponseEntity.ok(
                vanTripService.updateStatus(
                        id,
                        request.getStatus()
                )
        );
    }
    @PutMapping("/{id}/beats")
    public ResponseEntity<VanTripResponseDTO> assignBeats(
            @PathVariable Long id,
            @Valid @RequestBody VanTripBeatRequestDTO request) {

        return ResponseEntity.ok(
                vanTripService.assignBeats(
                        id,
                        request.getBeatIds()
                )
        );
    }
    @PutMapping("/{id}/dealers")
    public ResponseEntity<VanTripResponseDTO> assignDealers(
            @PathVariable Long id,
            @Valid @RequestBody VanTripDealerRequestDTO request) {

        return ResponseEntity.ok(
                vanTripService.assignDealers(
                        id,
                        request.getDealerIds()
                )
        );
    }
}