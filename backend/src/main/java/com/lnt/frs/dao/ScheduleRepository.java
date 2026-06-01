package com.lnt.frs.dao;

import com.lnt.frs.bean.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, String> {

    @Query("""
        SELECT s FROM Schedule s
        JOIN FETCH s.flight
        JOIN FETCH s.route r
        WHERE LOWER(r.source) = LOWER(:source)
          AND LOWER(r.destination) = LOWER(:destination)
    """)
    List<Schedule> findBySourceAndDestination(
            @Param("source") String source,
            @Param("destination") String destination);

    @Query("SELECT s FROM Schedule s JOIN FETCH s.flight JOIN FETCH s.route")
    List<Schedule> findAllWithDetails();
}
