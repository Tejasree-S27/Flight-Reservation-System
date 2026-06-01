package com.lnt.frs.servlet;

import com.lnt.frs.dto.*;
import com.lnt.frs.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Customer REST controller – /api/customer
 * Maps to Customer interface (DD section 3.5)
 * All endpoints require ROLE_CUSTOMER
 */
@RestController
@RequestMapping("/api/customer")
@PreAuthorize("hasRole('CUSTOMER')")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    // ======================== RESERVATIONS ========================

    /** US-003: Reserve ticket with payment */
    @PostMapping("/reservations")
    public ResponseEntity<?> reserveTicket(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody ReservationRequest req) {

        String result = customerService.reserveTicket(req, userId);

        if (result == null || result.startsWith("ERROR") || result.startsWith("FAIL")) {
            String msg = result != null && result.contains(":")
                    ? result.split(":", 2)[1]
                    : "Reservation failed";
            return ResponseEntity.badRequest().body(ApiResponse.fail(msg));
        }

        ReservationResponse res = customerService.viewTicket(result);
        return ResponseEntity.ok(ApiResponse.success("Reservation confirmed. ID: " + result, res));
    }

    /** US-004: Cancel ticket (only before journey date per RS) */
    @PatchMapping("/reservations/{reservationId}/cancel")
    public ResponseEntity<?> cancelTicket(
            @AuthenticationPrincipal String userId,
            @PathVariable String reservationId) {

        boolean ok = customerService.cancelTicket(reservationId, userId);
        return ok
                ? ResponseEntity.ok(ApiResponse.success("Reservation cancelled", null))
                : ResponseEntity.badRequest().body(
                    ApiResponse.fail("Cancellation failed. Either not found, already cancelled, or journey date has passed."));
    }

    /** US-004/US-005: View all my reservations */
    @GetMapping("/reservations")
    public ResponseEntity<?> myReservations(@AuthenticationPrincipal String userId) {
        List<ReservationResponse> list = customerService.viewMyReservations(userId);
        return ResponseEntity.ok(ApiResponse.success("OK", list));
    }

    /** US-005: View a specific ticket */
    @GetMapping("/reservations/{reservationId}")
    public ResponseEntity<?> viewTicket(
            @AuthenticationPrincipal String userId,
            @PathVariable String reservationId) {

        ReservationResponse res = customerService.viewTicket(reservationId);
        if (res == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.success("OK", res));
    }

    /** US-006: Print ticket – returns same data, frontend triggers window.print() */
    @GetMapping("/reservations/{reservationId}/print")
    public ResponseEntity<?> printTicket(
            @AuthenticationPrincipal String userId,
            @PathVariable String reservationId) {

        ReservationResponse res = customerService.printTicket(reservationId);
        if (res == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.success("OK", res));
    }
}
