package com.karthick.Wholesale_distribution_B2B_orderiing_System.controller;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.DealerRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.DealerResponseDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.dto.DealerSalespersonRequestDTO;
import com.karthick.Wholesale_distribution_B2B_orderiing_System.service.DealerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/dealers")
public class DealerController {
    @Autowired
    private DealerService dealerService;

    @PostMapping
    public String addDealer(@Valid @RequestBody DealerRequestDTO dto){
        dealerService.addDealer(dto);
        return "Dealer Added Successfully.";
    }
    @GetMapping
    public Page<DealerResponseDTO> getAllDealers(@RequestParam (defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size,@RequestParam(defaultValue = "id") String sortBy,@RequestParam(defaultValue = "asc") String direction){
        return dealerService.getAllDealers(page, size,sortBy,direction);
    }
    @GetMapping("/{id}")
    public DealerResponseDTO getDealerById(@PathVariable Long id){
        return dealerService.getDealerById(id);
    }
    @PutMapping("/{id}")
    public String updateDealer(@PathVariable Long id,@Valid@RequestBody DealerRequestDTO dto){
        dealerService.updateDealer(id,dto);
        return "Dealer Updated Successfully";
    }
    @DeleteMapping("/{id}")
    public String deleteDealer(@PathVariable Long id){
        dealerService.deleteDealer(id);
        return "Dealer Deleted Successfully";
    }
    @GetMapping("/search")
    public List<DealerResponseDTO> getDealerByName(@RequestParam String keyword){
        return dealerService.getDealerByName(keyword);
    }
    @GetMapping("/salesperson/{salespersonId}")
    public ResponseEntity<List<DealerResponseDTO>> getDealersBySalesperson(
            @PathVariable Long salespersonId) {

        return ResponseEntity.ok(
                dealerService.getDealersBySalesperson(salespersonId)
        );
    }
    @PutMapping("/{dealerId}/salesperson")
    public ResponseEntity<DealerResponseDTO> assignSalesperson(
            @PathVariable Long dealerId,
            @Valid @RequestBody DealerSalespersonRequestDTO request) {

        return ResponseEntity.ok(
                dealerService.assignSalesperson(
                        dealerId,
                        request.getSalespersonId()
                )
        );
    }
}
