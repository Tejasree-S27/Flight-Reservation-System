package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "frs_tbl_route")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Route {

    @Id
    @Column(name = "route_id", length = 8)
    private String routeId;

    @Column(name = "source", length = 20, nullable = false)
    private String source;

    @Column(name = "destination", length = 20, nullable = false)
    private String destination;

    /** Distance in km/miles */
    @Column(name = "distance", nullable = false)
    private double distance;

    /** Fare per km */
    @Column(name = "fare", nullable = false)
    private double fare;

    @OneToMany(mappedBy = "route", cascade = CascadeType.ALL)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Schedule> schedules;
}
