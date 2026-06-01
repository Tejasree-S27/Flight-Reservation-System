package com.lnt.frs.dao;
import com.lnt.frs.bean.Route;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface RouteRepository extends JpaRepository<Route, String> {
    List<Route> findBySourceIgnoreCaseAndDestinationIgnoreCase(String source, String destination);
    Optional<Route> findByRouteId(String routeId);
}
