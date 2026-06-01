package com.lnt.frs.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FlightRequest {

    @NotBlank @Size(max = 15)
    public String flightName;

    @Min(1)
    public int seatingCapacity;

    @Min(1)
    public int reservationCapacity;
}
