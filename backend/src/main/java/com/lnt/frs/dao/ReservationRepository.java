package com.lnt.frs.dao;

import com.lnt.frs.bean.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, String> {

    @Query("""
        SELECT r FROM Reservation r
        JOIN FETCH r.user
        JOIN FETCH r.schedule s
        JOIN FETCH s.flight
        JOIN FETCH s.route
        WHERE r.user.userId = :userId
    """)
    List<Reservation> findByUserId(@Param("userId") String userId);

    @Query("""
        SELECT r FROM Reservation r
        JOIN FETCH r.user
        JOIN FETCH r.schedule s
        JOIN FETCH s.flight
        JOIN FETCH s.route
        WHERE r.reservationId = :id
    """)
    Optional<Reservation> findByIdWithDetails(@Param("id") String id);

    @Query("""
        SELECT r FROM Reservation r
        JOIN FETCH r.passengers
        JOIN FETCH r.user
        JOIN FETCH r.schedule s
        JOIN FETCH s.flight f
        JOIN FETCH s.route
        WHERE f.flightId = :flightId
          AND r.journeyDate = :journeyDate
          AND r.bookingStatus = 1
    """)
    List<Reservation> findPassengersByFlightAndDate(
            @Param("flightId") String flightId,
            @Param("journeyDate") java.time.LocalDate journeyDate);
}
