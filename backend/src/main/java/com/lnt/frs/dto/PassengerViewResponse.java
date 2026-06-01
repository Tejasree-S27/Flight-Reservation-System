package com.lnt.frs.dto;

import lombok.*;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PassengerViewResponse {
    private String reservationId;
    private String userId;
    private String passengerName;
    private String gender;
    private int age;
    private String seatNo;
    private LocalDate bookingDate;
    private LocalDate journeyDate;
    private String flightName;
    private String flightId;
}
