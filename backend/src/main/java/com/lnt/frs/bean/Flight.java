package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "frs_tbl_flight")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Flight {

    @Id
    @Column(name = "flight_id", length = 6)
    private String flightId;

    @Column(name = "flight_name", length = 15, nullable = false)
    private String flightName;

    @Column(name = "seating_capacity", nullable = false)
    private int seatingCapacity;

    @Column(name = "reservation_capacity", nullable = false)
    private int reservationCapacity;

    @OneToMany(mappedBy = "flight", cascade = CascadeType.ALL)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Schedule> schedules;
}
