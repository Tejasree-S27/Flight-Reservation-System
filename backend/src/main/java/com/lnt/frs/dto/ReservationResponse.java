package com.lnt.frs.dto;

import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReservationResponse {
    private String reservationId;
    private String scheduleId;
    private String flightId;
    private String flightName;
    private String source;
    private String destination;
    private String reservationType;
    private LocalDate bookingDate;
    private LocalDate journeyDate;
    private int noOfSeats;
    private double totalFare;
    private int bookingStatus;
    private String statusLabel;
    private String departureTime;
    private List<PassengerResponse> passengers;
}
