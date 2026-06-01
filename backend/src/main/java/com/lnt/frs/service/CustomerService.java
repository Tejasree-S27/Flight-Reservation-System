package com.lnt.frs.service;

import com.lnt.frs.dto.*;
import java.util.List;

public interface CustomerService {

    List<ScheduleResponse> viewScheduleByRoute(String source, String destination, String journeyDate);

    String reserveTicket(ReservationRequest req, String userId);

    boolean cancelTicket(String reservationId, String userId);

    ReservationResponse viewTicket(String reservationId);

    ReservationResponse printTicket(String reservationId);

    List<ReservationResponse> viewMyReservations(String userId);
}