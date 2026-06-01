package com.lnt.frs.servlet;

import com.lnt.frs.dto.*;
import com.lnt.frs.service.CustomerService;
import com.lnt.frs.service.AdministratorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Schedule search – /api/schedules
 * Accessible to both Admin and Customer (authenticated).
 * US-002: view flight/schedule details
 */
@RestController
@RequestMapping("/api/schedules")
@RequiredArgsConstructor
public class ScheduleController {

    private final CustomerService customerService;
    private final AdministratorService adminService;

    /**
     * US-002: Search schedules by source, destination, and optional journey date.
     * Returns list of available schedules with fare info.
     */
    @GetMapping("/search")
    public ResponseEntity<?> search(
            @RequestParam String source,
            @RequestParam String destination,
            @RequestParam(required = false) String journeyDate) {

        List<ScheduleResponse> schedules =
                customerService.viewScheduleByRoute(source, destination, journeyDate);
        return ResponseEntity.ok(ApiResponse.success("OK", schedules));
    }

    /** Get all schedules (used by customer browse page) */
    @GetMapping
    public ResponseEntity<?> all() {
        return ResponseEntity.ok(ApiResponse.success("OK", adminService.viewAllSchedules()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> one(@PathVariable String id) {
        ScheduleResponse s = adminService.viewByScheduleId(id);
        if (s == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.success("OK", s));
    }
}
