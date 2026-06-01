package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "frs_tbl_reservation")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reservation {

    @Id
    @Column(name = "reservation_id", length = 8)
    private String reservationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private UserCredentials user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "schedule_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Schedule schedule;

    /** Economy / Business / First Class */
    @Column(name = "reservation_type", length = 20, nullable = false)
    private String reservationType;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "journey_date", nullable = false)
    private LocalDate journeyDate;

    @Column(name = "no_of_seats", nullable = false)
    private int noOfSeats;

    /** Total = distance * farePerKm * noOfSeats */
    @Column(name = "total_fare", nullable = false)
    private double totalFare;

    /** 1 = confirmed, 0 = cancelled */
    @Column(name = "booking_status", nullable = false)
    private int bookingStatus;

    @OneToMany(mappedBy = "reservation", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude 
    private List<Passenger> passengers;
}
