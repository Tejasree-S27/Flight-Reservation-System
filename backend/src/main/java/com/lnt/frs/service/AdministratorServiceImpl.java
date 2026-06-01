package com.lnt.frs.service;

import com.lnt.frs.bean.*;
import com.lnt.frs.dao.*;
import com.lnt.frs.dto.*;
import com.lnt.frs.util.IdGeneratorUtil;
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
public class AdministratorServiceImpl implements AdministratorService {

    private final FlightRepository flightRepo;
    private final RouteRepository routeRepo;
    private final ScheduleRepository scheduleRepo;
    private final ReservationRepository reservationRepo;
    private final IdGeneratorUtil idGen;

    // ======================== FLIGHT ========================

    @Override
    @Transactional
    public String addFlight(FlightRequest req) {
        try {
            String id = idGen.nextFlightId(req.flightName);
            Flight f = Flight.builder()
                    .flightId(id)
                    .flightName(req.flightName)
                    .seatingCapacity(req.seatingCapacity)
                    .reservationCapacity(req.reservationCapacity)
                    .build();
            flightRepo.save(f);
            log.info("Flight added: {}", id);
            return "SUCCESS:" + id;
        } catch (Exception e) {
            log.error("addFlight error", e);
            return "ERROR";
        }
    }

    @Override
    @Transactional
    public boolean modifyFlight(String flightId, FlightRequest req) {
        return flightRepo.findById(flightId).map(f -> {
            f.setFlightName(req.flightName);
            f.setSeatingCapacity(req.seatingCapacity);
            f.setReservationCapacity(req.reservationCapacity);
            flightRepo.save(f);
            return true;
        }).orElse(false);
    }

    @Override
    @Transactional
    public int removeFlight(List<String> flightIds) {
        int count = 0;
        for (String id : flightIds) {
            if (flightRepo.existsById(id)) {
                flightRepo.deleteById(id);
                count++;
            }
        }
        return count;
    }

    @Override
    public FlightResponse viewByFlightId(String flightId) {
        return flightRepo.findById(flightId).map(this::toFlightResponse).orElse(null);
    }

    @Override
    public List<FlightResponse> viewAllFlights() {
        return flightRepo.findAll().stream().map(this::toFlightResponse).collect(Collectors.toList());
    }

    // ======================== ROUTE ========================

    @Override
    @Transactional
    public String addRoute(RouteRequest req) {
        try {
            String id = idGen.nextRouteId(req.source, req.destination);
            Route r = Route.builder()
                    .routeId(id).source(req.source)
                    .destination(req.destination)
                    .distance(req.distance).fare(req.fare)
                    .build();
            routeRepo.save(r);
            return "SUCCESS:" + id;
        } catch (Exception e) {
            log.error("addRoute error", e);
            return "ERROR";
        }
    }

    @Override
    @Transactional
    public boolean modifyRoute(String routeId, RouteRequest req) {
        return routeRepo.findById(routeId).map(r -> {
            r.setSource(req.source); r.setDestination(req.destination);
            r.setDistance(req.distance); r.setFare(req.fare);
            routeRepo.save(r); return true;
        }).orElse(false);
    }

    @Override
    @Transactional
    public int removeRoute(List<String> routeIds) {
        int count = 0;
        for (String id : routeIds) { if (routeRepo.existsById(id)) { routeRepo.deleteById(id); count++; } }
        return count;
    }

    @Override
    public RouteResponse viewByRouteId(String routeId) {
        return routeRepo.findById(routeId).map(this::toRouteResponse).orElse(null);
    }

    @Override
    public List<RouteResponse> viewAllRoutes() {
        return routeRepo.findAll().stream().map(this::toRouteResponse).collect(Collectors.toList());
    }

    // ======================== SCHEDULE ========================

    @Override
    @Transactional
    public String addSchedule(ScheduleRequest req) {
        try {
            Flight f = flightRepo.findById(req.flightId)
                    .orElseThrow(() -> new RuntimeException("Flight not found"));
            Route r = routeRepo.findById(req.routeId)
                    .orElseThrow(() -> new RuntimeException("Route not found"));
            String id = idGen.nextScheduleId(r.getSource(), r.getDestination());
            Schedule s = Schedule.builder()
                    .scheduleId(id).flight(f).route(r)
                    .travelDuration(req.travelDuration)
                    .availableDays(req.availableDays)
                    .departureTime(req.departureTime)
                    .build();
            scheduleRepo.save(s);
            return "SUCCESS:" + id;
        } catch (Exception e) {
            log.error("addSchedule error", e);
            return "ERROR";
        }
    }

    @Override
    @Transactional
    public boolean modifySchedule(String scheduleId, ScheduleRequest req) {
        return scheduleRepo.findById(scheduleId).map(s -> {
            flightRepo.findById(req.flightId).ifPresent(s::setFlight);
            routeRepo.findById(req.routeId).ifPresent(s::setRoute);
            s.setTravelDuration(req.travelDuration);
            s.setAvailableDays(req.availableDays);
            s.setDepartureTime(req.departureTime);
            scheduleRepo.save(s); return true;
        }).orElse(false);
    }

    @Override
    @Transactional
    public int removeSchedule(List<String> scheduleIds) {
        int count = 0;
        for (String id : scheduleIds) { if (scheduleRepo.existsById(id)) { scheduleRepo.deleteById(id); count++; } }
        return count;
    }

    @Override
    public ScheduleResponse viewByScheduleId(String scheduleId) {
        return scheduleRepo.findById(scheduleId).map(this::toScheduleResponse).orElse(null);
    }

    @Override
    public List<ScheduleResponse> viewAllSchedules() {
        return scheduleRepo.findAllWithDetails().stream().map(this::toScheduleResponse).collect(Collectors.toList());
    }

    // ======================== PASSENGERS ========================

    @Override
    public List<PassengerViewResponse> viewPassengersByFlight(String flightId, String journeyDateStr) {
        LocalDate date = LocalDate.parse(journeyDateStr);
        return reservationRepo.findPassengersByFlightAndDate(flightId, date).stream()
                .flatMap(res -> res.getPassengers().stream().map(p ->
                    PassengerViewResponse.builder()
                        .reservationId(res.getReservationId())
                        .userId(res.getUser().getUserId())
                        .passengerName(p.getName())
                        .gender(p.getGender())
                        .age(p.getAge())
                        .seatNo(p.getSeatNo())
                        .bookingDate(res.getBookingDate())
                        .journeyDate(res.getJourneyDate())
                        .flightName(res.getSchedule().getFlight().getFlightName())
                        .flightId(flightId)
                        .build()))
                .collect(Collectors.toList());
    }

    // ======================== MAPPERS ========================

    private FlightResponse toFlightResponse(Flight f) {
        return FlightResponse.builder()
                .flightId(f.getFlightId()).flightName(f.getFlightName())
                .seatingCapacity(f.getSeatingCapacity())
                .reservationCapacity(f.getReservationCapacity()).build();
    }

    private RouteResponse toRouteResponse(Route r) {
        return RouteResponse.builder()
                .routeId(r.getRouteId()).source(r.getSource())
                .destination(r.getDestination()).distance(r.getDistance()).fare(r.getFare()).build();
    }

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
                .departureTime(s.getDepartureTime()).build();
    }
}
