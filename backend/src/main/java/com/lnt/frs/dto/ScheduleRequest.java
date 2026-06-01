package com.lnt.frs.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScheduleRequest {

    @NotBlank
    public String flightId;

    @NotBlank
    public String routeId;

    @Min(1)
    public int travelDuration;

    @NotBlank @Size(max = 30)
    public String availableDays;

    @NotBlank @Pattern(regexp = "\\d{2}:\\d{2}", message = "Departure time must be HH:MM")
    public String departureTime;
}
