package com.lnt.frs.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PassengerRequest {

    @NotBlank @Size(max = 20)
    public String name;

    @NotBlank @Size(max = 6)
    public String gender;

    @Min(0) @Max(120)
    public int age;

    @NotBlank @Size(max = 10)
    public String seatNo;
}
