package com.lnt.frs.dao;
import com.lnt.frs.bean.Flight;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface FlightRepository extends JpaRepository<Flight, String> {
    boolean existsByFlightIdStartingWith(String prefix);
    List<Flight> findAll();
}
