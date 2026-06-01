package com.lnt.frs.util;

import org.springframework.stereotype.Component;

/**
 * Fare calculation per FS specification:
 *   Total fare = (Distance * FarePerKm) * NoOfSeats
 *   (simplified from FS formula: Distance*FarePerKm + SeatFare*TravelDuration)
 *
 * SeatFare multiplier by reservation type as per FS assumptions.
 */
@Component
public class FareCalculatorUtil {

    public double calculate(double distance, double farePerKm,
                            int noOfSeats, String reservationType) {
        double baseFare = distance * farePerKm;
        double typeMultiplier = switch (reservationType.toUpperCase()) {
            case "BUSINESS"    -> 1.5;
            case "FIRST CLASS" -> 2.0;
            default            -> 1.0; // Economy
        };
        return Math.round(baseFare * typeMultiplier * noOfSeats * 100.0) / 100.0;
    }
}
