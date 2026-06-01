package com.lnt.frs.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RouteRequest {

    @NotBlank @Size(max = 20)
    public String source;

    @NotBlank @Size(max = 20)
    public String destination;

    @DecimalMin("1.0")
    public double distance;

    @DecimalMin("0.01")
    public double fare;
}
