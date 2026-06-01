package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "frs_tbl_passenger")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Passenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reservation_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Reservation reservation;

    @Column(name = "name", length = 20, nullable = false)
    private String name;

    @Column(name = "gender", length = 6, nullable = false)
    private String gender;

    @Column(name = "age", nullable = false)
    private int age;

    @Column(name = "seat_no", length = 10, nullable = false)
    private String seatNo;
}
