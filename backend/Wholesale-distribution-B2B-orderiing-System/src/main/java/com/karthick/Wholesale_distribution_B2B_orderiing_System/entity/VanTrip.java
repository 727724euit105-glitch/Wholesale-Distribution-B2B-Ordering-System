package com.karthick.Wholesale_distribution_B2B_orderiing_System.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "van_trips")
public class VanTrip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate tripDate;

    @ManyToOne
    @JoinColumn(name = "salesperson_id", nullable = false)
    private Salesperson salesperson;

    @Column(nullable = false)
    private String vehicleNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VanTripStatus status;

    @ManyToMany
    @JoinTable(
            name = "van_trip_beats",
            joinColumns = @JoinColumn(name = "van_trip_id"),
            inverseJoinColumns = @JoinColumn(name = "beat_id")
    )
    private List<Beat> beats = new ArrayList<>();

    @ManyToMany
    @JoinTable(
            name = "van_trip_dealers",
            joinColumns = @JoinColumn(name = "van_trip_id"),
            inverseJoinColumns = @JoinColumn(name = "dealer_id")
    )
    private List<Dealer> dealers = new ArrayList<>();

    public VanTrip() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getTripDate() {
        return tripDate;
    }

    public void setTripDate(LocalDate tripDate) {
        this.tripDate = tripDate;
    }

    public Salesperson getSalesperson() {
        return salesperson;
    }

    public void setSalesperson(Salesperson salesperson) {
        this.salesperson = salesperson;
    }

    public String getVehicleNumber() {
        return vehicleNumber;
    }

    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }

    public VanTripStatus getStatus() {
        return status;
    }

    public void setStatus(VanTripStatus status) {
        this.status = status;
    }

    public List<Beat> getBeats() {
        return beats;
    }

    public void setBeats(List<Beat> beats) {
        this.beats = beats;
    }

    public List<Dealer> getDealers() {
        return dealers;
    }

    public void setDealers(List<Dealer> dealers) {
        this.dealers = dealers;
    }
}