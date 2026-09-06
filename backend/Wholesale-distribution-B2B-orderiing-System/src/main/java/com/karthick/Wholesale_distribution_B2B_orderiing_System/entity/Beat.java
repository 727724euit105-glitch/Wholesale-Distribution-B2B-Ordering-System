package com.karthick.Wholesale_distribution_B2B_orderiing_System.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "beats")
public class Beat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String beatName;

    @Column(nullable = false)
    private String area;

    @ManyToOne
    @JoinColumn(name = "salesperson_id", nullable = false)
    private Salesperson salesperson;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BeatStatus status;

    // getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBeatName() {
        return beatName;
    }

    public void setBeatName(String beatName) {
        this.beatName = beatName;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public Salesperson getSalesperson() {
        return salesperson;
    }

    public void setSalesperson(Salesperson salesperson) {
        this.salesperson = salesperson;
    }

    public BeatStatus getStatus() {
        return status;
    }

    public void setStatus(BeatStatus status) {
        this.status = status;
    }
}