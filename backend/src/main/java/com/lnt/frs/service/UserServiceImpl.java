package com.lnt.frs.service;

import com.lnt.frs.bean.*;
import com.lnt.frs.dao.*;
import com.lnt.frs.dto.*;
import com.lnt.frs.util.IdGeneratorUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserCredentialsRepository credRepo;
    private final UserProfileRepository profileRepo;
    private final IdGeneratorUtil idGen;
    private final PasswordEncoder passwordEncoder;

    /**
     * Returns "A" (Admin), "C" (Customer), "FAIL", "INVALID"
     * As per DD: wrong credentials → "INVALID"
     */
    @Override
    @Transactional
    public String login(String userId, String password) {
        return credRepo.findByUserId(userId).map(cred -> {
            if (!passwordEncoder.matches(password, cred.getPassword())) return "INVALID";
            cred.setLoginStatus(1);
            credRepo.save(cred);
            return cred.getUserType(); // "A" or "C"
        }).orElse("INVALID");
    }

    @Override
    @Transactional
    public boolean logout(String userId) {
        return credRepo.findByUserId(userId).map(cred -> {
            cred.setLoginStatus(0);
            credRepo.save(cred);
            return true;
        }).orElse(false);
    }

    /**
     * Returns "SUCCESS" | "FAIL" | "INVALID"
     */
    @Override
    @Transactional
    public String changePassword(String userId, String oldPassword, String newPassword) {
        return credRepo.findByUserId(userId).map(cred -> {
            if (!passwordEncoder.matches(oldPassword, cred.getPassword())) return "INVALID";
            cred.setPassword(passwordEncoder.encode(newPassword));
            credRepo.save(cred);
            return "SUCCESS";
        }).orElse("FAIL");
    }

    /**
     * Returns generated userId (e.g. "HA1000") or "FAIL"
     */
    @Override
    @Transactional
    public String register(RegisterRequest req) {
        try {
            String userId = idGen.nextUserId(req.firstName);

            UserCredentials cred = UserCredentials.builder()
                    .userId(userId)
                    .password(passwordEncoder.encode(req.password))
                    .userType("C")
                    .loginStatus(0)
                    .build();

            UserProfile profile = UserProfile.builder()
                    .userId(userId)
                    .credentials(cred)
                    .firstName(req.firstName)
                    .lastName(req.lastName)
                    .dateOfBirth(req.dateOfBirth)
                    .gender(req.gender)
                    .street(req.street)
                    .location(req.location)
                    .city(req.city)
                    .state(req.state)
                    .pinCode(req.pinCode)
                    .mobileNo(req.mobileNo)
                    .emailId(req.emailId)
                    .build();

            cred.setProfile(profile);
            credRepo.save(cred);
            log.info("New user registered: {}", userId);
            return userId;
        } catch (Exception e) {
            log.error("Registration failed: {}", e.getMessage());
            return "FAIL";
        }
    }

    @Override
    public UserProfileResponse getProfile(String userId) {
        return profileRepo.findById(userId).map(p ->
            UserProfileResponse.builder()
                .userId(p.getUserId()).firstName(p.getFirstName()).lastName(p.getLastName())
                .dateOfBirth(p.getDateOfBirth()).gender(p.getGender()).street(p.getStreet())
                .location(p.getLocation()).city(p.getCity()).state(p.getState())
                .pinCode(p.getPinCode()).mobileNo(p.getMobileNo()).emailId(p.getEmailId())
                .userType(p.getCredentials().getUserType())
                .build()
        ).orElse(null);
    }
}
