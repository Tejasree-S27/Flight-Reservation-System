package com.lnt.frs.dao;

import com.lnt.frs.bean.UserCredentials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserCredentialsRepository extends JpaRepository<UserCredentials, String> {
    Optional<UserCredentials> findByUserId(String userId);
    boolean existsByUserId(String userId);
}
