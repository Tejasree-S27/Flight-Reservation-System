package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "frs_tbl_schedule")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Schedule {

    @Id
    @Column(name = "schedule_id", length = 8)
    private String scheduleId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "flight_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Flight flight;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "route_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Route route;

    /** Travel duration in hours */
    @Column(name = "travel_duration", nullable = false)
    private int travelDuration;

    /** Comma-separated: Mon,Wed,Fri */
    @Column(name = "available_days", length = 30, nullable = false)
    private String availableDays;

    /** HH:MM format */
    @Column(name = "departure_time", length = 5, nullable = false)
    private String departureTime;

    @OneToMany(mappedBy = "schedule", cascade = CascadeType.ALL)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Reservation> reservations;
}
