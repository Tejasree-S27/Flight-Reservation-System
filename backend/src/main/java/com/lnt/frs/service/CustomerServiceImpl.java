package com.lnt.frs.service;

import com.lnt.frs.bean.*;
import com.lnt.frs.dao.*;
import com.lnt.frs.dto.*;
import com.lnt.frs.util.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomerServiceImpl implements CustomerService {

    private final ScheduleRepository scheduleRepo;
    private final ReservationRepository reservationRepo;
    private final UserCredentialsRepository userRepo;
    private final CreditCardRepository cardRepo;
    private final IdGeneratorUtil idGen;
    private final FareCalculatorUtil fareCalc;

    // ================= VIEW SCHEDULE =================
    @Override
    public List<ScheduleResponse> viewScheduleByRoute(String source, String destination, String journeyDate) {
        return scheduleRepo.findBySourceAndDestination(source, destination)
                .stream()
                .map(this::toScheduleResponse)
                .collect(Collectors.toList());
    }

    // ================= RESERVE =================
    @Override
    @Transactional
    public String reserveTicket(ReservationRequest req, String userId) {
        try {
            UserCredentials user = userRepo.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (req.journeyDate.isBefore(LocalDate.now())) {
                return "FAIL:Journey date must be in the future";
            }

            if (req.passengers == null || req.passengers.size() != req.noOfSeats) {
                return "FAIL:Passenger count must match number of seats";
            }

            Schedule schedule = scheduleRepo.findById(req.scheduleId)
                    .orElseThrow(() -> new RuntimeException("Schedule not found"));

            Route route = schedule.getRoute();

            double totalFare = fareCalc.calculate(
                    route.getDistance(),
                    route.getFare(),
                    req.noOfSeats,
                    req.reservationType
            );

            CreditCard card = cardRepo.findByCreditCardNumber(req.creditCardNumber)
                    .orElseThrow(() -> new RuntimeException("Credit card not found"));

            if (card.getCreditBalance() < totalFare) {
                return "FAIL:Insufficient credit balance";
            }

            card.setCreditBalance(card.getCreditBalance() - totalFare);
            cardRepo.save(card);

            String resId = idGen.nextReservationId(route.getSource(), route.getDestination());

            Reservation reservation = Reservation.builder()
                    .reservationId(resId)
                    .user(user)
                    .schedule(schedule)
                    .reservationType(req.reservationType)
                    .bookingDate(LocalDate.now())
                    .journeyDate(req.journeyDate)
                    .noOfSeats(req.noOfSeats)
                    .totalFare(totalFare)
                    .bookingStatus(1) // 1 = confirmed
                    .build();

            List<Passenger> passengers = req.passengers.stream()
                    .map(p -> Passenger.builder()
                            .reservation(reservation)
                            .name(p.name)
                            .gender(p.gender)
                            .age(p.age)
                            .seatNo(p.seatNo)
                            .build())
                    .collect(Collectors.toList());

            reservation.setPassengers(passengers);
            reservationRepo.save(reservation);

            log.info("Reservation created: {} for user {}", resId, userId);
            return resId;

        } catch (Exception e) {
            log.error("Reserve error: ", e);
            return "ERROR:" + e.getMessage();
        }
    }

    // ================= CANCEL =================
    @Override
    @Transactional
    public boolean cancelTicket(String reservationId, String userId) {

        Reservation r = reservationRepo.findByIdWithDetails(reservationId)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        // ownership check
        if (!r.getUser().getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized cancellation");
        }

        // already cancelled
        if (r.getBookingStatus() == 0) {
            throw new RuntimeException("Reservation already cancelled");
        }

        // past journey check
        if (!r.getJourneyDate().isAfter(LocalDate.now())) {
            throw new RuntimeException("Cannot cancel past journey");
        }

        r.setBookingStatus(0);
        reservationRepo.save(r);

        log.info("Reservation {} cancelled by {}", reservationId, userId);
        return true;
    }

    // ================= VIEW =================
    @Override
    public ReservationResponse viewTicket(String reservationId) {
        return reservationRepo.findByIdWithDetails(reservationId)
                .map(this::toReservationResponse)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));
    }

    @Override
    public ReservationResponse printTicket(String reservationId) {
        return viewTicket(reservationId);
    }

    @Override
    public List<ReservationResponse> viewMyReservations(String userId) {
        return reservationRepo.findByUserId(userId)
                .stream()
                .map(this::toReservationResponse)
                .collect(Collectors.toList());
    }

    // ================= MAPPERS =================

    private ScheduleResponse toScheduleResponse(Schedule s) {
        return ScheduleResponse.builder()
                .scheduleId(s.getScheduleId())
                .flightId(s.getFlight().getFlightId())
                .flightName(s.getFlight().getFlightName())
                .routeId(s.getRoute().getRouteId())
                .source(s.getRoute().getSource())
                .destination(s.getRoute().getDestination())
                .distance(s.getRoute().getDistance())
                .farePerKm(s.getRoute().getFare())
                .travelDuration(s.getTravelDuration())
                .availableDays(s.getAvailableDays())
                .departureTime(s.getDepartureTime())
                .build();
    }

    private ReservationResponse toReservationResponse(Reservation r) {

        List<PassengerResponse> passengers = r.getPassengers() == null
                ? List.of()
                : r.getPassengers().stream()
                .map(p -> PassengerResponse.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .gender(p.getGender())
                        .age(p.getAge())
                        .seatNo(p.getSeatNo())
                        .build())
                .collect(Collectors.toList());

        return ReservationResponse.builder()
                .reservationId(r.getReservationId())
                .scheduleId(r.getSchedule().getScheduleId())
                .flightId(r.getSchedule().getFlight().getFlightId())
                .flightName(r.getSchedule().getFlight().getFlightName())
                .source(r.getSchedule().getRoute().getSource())
                .destination(r.getSchedule().getRoute().getDestination())
                .reservationType(r.getReservationType())
                .bookingDate(r.getBookingDate())
                .journeyDate(r.getJourneyDate())
                .noOfSeats(r.getNoOfSeats())
                .totalFare(r.getTotalFare())
                .bookingStatus(r.getBookingStatus())
                .statusLabel(r.getBookingStatus() == 1 ? "Confirmed" : "Cancelled")
                .departureTime(r.getSchedule().getDepartureTime())
                .passengers(passengers)
                .build();
    }
}