package com.lnt.frs.servlet;

import com.lnt.frs.dto.*;
import com.lnt.frs.service.AdministratorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Admin REST controller – /api/admin
 * Maps to Administrator interface (DD section 3.5)
 * All endpoints require ROLE_ADMIN
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdministratorService adminService;

    

    @GetMapping("/flights")
    public ResponseEntity<?> getAllFlights() {
        return ResponseEntity.ok(ApiResponse.success("OK", adminService.viewAllFlights()));
    }

    @GetMapping("/flights/{id}")
    public ResponseEntity<?> getFlight(@PathVariable String id) {
        FlightResponse f = adminService.viewByFlightId(id);
        if (f == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.success("OK", f));
    }

    @PostMapping("/flights")
    public ResponseEntity<?> addFlight(@Valid @RequestBody FlightRequest req) {
        String result = adminService.addFlight(req);
        if (result.startsWith("SUCCESS")) {
            String id = result.split(":")[1];
            return ResponseEntity.ok(ApiResponse.success("Flight added: " + id, id));
        }
        return ResponseEntity.badRequest().body(ApiResponse.fail("Failed to add flight"));
    }

    @PutMapping("/flights/{id}")
    public ResponseEntity<?> updateFlight(@PathVariable String id,
                                          @Valid @RequestBody FlightRequest req) {
        boolean ok = adminService.modifyFlight(id, req);
        return ok ? ResponseEntity.ok(ApiResponse.success("Flight updated", null))
                  : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/flights/{id}")
    public ResponseEntity<?> deleteFlight(@PathVariable String id) {
        int count = adminService.removeFlight(List.of(id));
        return count > 0 ? ResponseEntity.ok(ApiResponse.success("Flight deleted", null))
                         : ResponseEntity.notFound().build();
    }

    

    @GetMapping("/routes")
    public ResponseEntity<?> getAllRoutes() {
        return ResponseEntity.ok(ApiResponse.success("OK", adminService.viewAllRoutes()));
    }

    @GetMapping("/routes/{id}")
    public ResponseEntity<?> getRoute(@PathVariable String id) {
        RouteResponse r = adminService.viewByRouteId(id);
        if (r == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.success("OK", r));
    }

    @PostMapping("/routes")
    public ResponseEntity<?> addRoute(@Valid @RequestBody RouteRequest req) {
        String result = adminService.addRoute(req);
        if (result.startsWith("SUCCESS")) {
            String id = result.split(":")[1];
            return ResponseEntity.ok(ApiResponse.success("Route added: " + id, id));
        }
        return ResponseEntity.badRequest().body(ApiResponse.fail("Failed to add route"));
    }

    @PutMapping("/routes/{id}")
    public ResponseEntity<?> updateRoute(@PathVariable String id,
                                         @Valid @RequestBody RouteRequest req) {
        boolean ok = adminService.modifyRoute(id, req);
        return ok ? ResponseEntity.ok(ApiResponse.success("Route updated", null))
                  : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/routes/{id}")
    public ResponseEntity<?> deleteRoute(@PathVariable String id) {
        int count = adminService.removeRoute(List.of(id));
        return count > 0 ? ResponseEntity.ok(ApiResponse.success("Route deleted", null))
                         : ResponseEntity.notFound().build();
    }

    

    @GetMapping("/schedules")
    public ResponseEntity<?> getAllSchedules() {
        return ResponseEntity.ok(ApiResponse.success("OK", adminService.viewAllSchedules()));
    }

    @GetMapping("/schedules/{id}")
    public ResponseEntity<?> getSchedule(@PathVariable String id) {
        ScheduleResponse s = adminService.viewByScheduleId(id);
        if (s == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.success("OK", s));
    }

    @PostMapping("/schedules")
    public ResponseEntity<?> addSchedule(@Valid @RequestBody ScheduleRequest req) {
        String result = adminService.addSchedule(req);
        if (result.startsWith("SUCCESS")) {
            String id = result.split(":")[1];
            return ResponseEntity.ok(ApiResponse.success("Schedule added: " + id, id));
        }
        return ResponseEntity.badRequest().body(ApiResponse.fail("Failed to add schedule: " + result));
    }

    @PutMapping("/schedules/{id}")
    public ResponseEntity<?> updateSchedule(@PathVariable String id,
                                            @Valid @RequestBody ScheduleRequest req) {
        boolean ok = adminService.modifySchedule(id, req);
        return ok ? ResponseEntity.ok(ApiResponse.success("Schedule updated", null))
                  : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/schedules/{id}")
    public ResponseEntity<?> deleteSchedule(@PathVariable String id) {
        int count = adminService.removeSchedule(List.of(id));
        return count > 0 ? ResponseEntity.ok(ApiResponse.success("Schedule deleted", null))
                         : ResponseEntity.notFound().build();
    }

    

    @GetMapping("/passengers")
    public ResponseEntity<?> viewPassengers(
            @RequestParam String flightId,
            @RequestParam String journeyDate) {
        List<PassengerViewResponse> passengers =
                adminService.viewPassengersByFlight(flightId, journeyDate);
        return ResponseEntity.ok(ApiResponse.success("OK", passengers));
    }
}
