package com.lnt.frs.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightResponse {
    private String flightId;
    private String flightName;
    private int seatingCapacity;
    private int reservationCapacity;
}
