package com.lnt.frs.dao;
import com.lnt.frs.bean.Passenger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface PassengerRepository extends JpaRepository<Passenger, Long> {
    List<Passenger> findByReservation_ReservationId(String reservationId);
}
