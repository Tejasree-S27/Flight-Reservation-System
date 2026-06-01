package com.lnt.frs.service;

import com.lnt.frs.dto.*;
import java.util.List;

/**
 * Administrator Entity interface – com.lnt.frs.service (DD section 3.5)
 * Methods mapped from DD specification.
 */
public interface AdministratorService {

    // --- Flight ---
    String addFlight(FlightRequest req);           // returns "SUCCESS" | "FAIL" | "ERROR"
    boolean modifyFlight(String flightId, FlightRequest req);
    int removeFlight(List<String> flightIds);

    // --- Route ---
    String addRoute(RouteRequest req);
    boolean modifyRoute(String routeId, RouteRequest req);
    int removeRoute(List<String> routeIds);

    // --- Schedule ---
    String addSchedule(ScheduleRequest req);
    boolean modifySchedule(String scheduleId, ScheduleRequest req);
    int removeSchedule(List<String> scheduleIds);

    // --- View ---
    FlightResponse viewByFlightId(String flightId);
    RouteResponse viewByRouteId(String routeId);
    ScheduleResponse viewByScheduleId(String scheduleId);
    List<FlightResponse> viewAllFlights();
    List<RouteResponse> viewAllRoutes();
    List<ScheduleResponse> viewAllSchedules();
    List<PassengerViewResponse> viewPassengersByFlight(String flightId, String journeyDate);
}
