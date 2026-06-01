package com.lnt.frs.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationRequest {

    @NotBlank
    public String scheduleId;

    @NotBlank
    public String reservationType;

    @NotNull
    public LocalDate journeyDate;

    @Min(1) @Max(10)
    public int noOfSeats;

    @NotBlank @Pattern(regexp = "\\d{16}", message = "Credit card number must be 16 digits")
    public String creditCardNumber;

    @NotEmpty @Size(min = 1, max = 10)
    @Valid
    public List<PassengerRequest> passengers;
}
