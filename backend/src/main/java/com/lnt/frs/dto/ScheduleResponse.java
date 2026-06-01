package com.lnt.frs.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScheduleResponse {
    private String scheduleId;
    private String flightId;
    private String flightName;
    private String routeId;
    private String source;
    private String destination;
    private double distance;
    private double farePerKm;
    private int travelDuration;
    private String availableDays;
    private String departureTime;
}
