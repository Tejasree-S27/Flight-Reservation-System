package com.lnt.frs.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RouteResponse {
    private String routeId;
    private String source;
    private String destination;
    private double distance;
    private double fare;
}
