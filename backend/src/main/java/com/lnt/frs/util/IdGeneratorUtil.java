package com.lnt.frs.util;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class IdGeneratorUtil {

    @PersistenceContext
    private EntityManager em;

    @Transactional
    public String nextUserId(String firstName) {
        return generate("user", safePrefix(firstName, 2));
    }

    @Transactional
    public String nextFlightId(String flightName) {
        return generate("flight", safePrefix(flightName, 2));
    }

    @Transactional
    public String nextRouteId(String source, String destination) {
        return generate("route", safePrefix(source, 2) + safePrefix(destination, 2));
    }

    @Transactional
    public String nextScheduleId(String source, String destination) {
        return generate("schedule", safePrefix(source, 2) + safePrefix(destination, 2));
    }

    @Transactional
    public String nextReservationId(String source, String destination) {
        return generate("reservation", safePrefix(source, 2) + safePrefix(destination, 2));
    }

    private String generate(String seqName, String prefix) {
        Number current = (Number) em
                .createNativeQuery("SELECT next_val FROM frs_id_seq WHERE seq_name = ?1 FOR UPDATE")
                .setParameter(1, seqName)
                .getSingleResult();
        long next = current.longValue();
        em.createNativeQuery("UPDATE frs_id_seq SET next_val = ?1 WHERE seq_name = ?2")
          .setParameter(1, next + 1)
          .setParameter(2, seqName)
          .executeUpdate();
        return prefix.toUpperCase() + next;
    }

    private String safePrefix(String value, int len) {
        if (value == null || value.isBlank()) return "XX";
        String clean = value.replaceAll("[^a-zA-Z]", "");
        if (clean.length() < len) clean = clean + "X".repeat(len - clean.length());
        return clean.substring(0, len).toUpperCase();
    }
}
