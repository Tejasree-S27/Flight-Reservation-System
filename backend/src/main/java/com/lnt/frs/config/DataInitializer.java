package com.lnt.frs.config;

import com.lnt.frs.bean.UserCredentials;
import com.lnt.frs.bean.UserProfile;
import com.lnt.frs.dao.UserCredentialsRepository;
import com.lnt.frs.dao.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserCredentialsRepository credRepo;
    private final UserProfileRepository profileRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        ensureAdmin("AD1000", "Admin", "One",   "admin1@xyz.com", "9876543210", "Mumbai", "Maharashtra", "400001", "123 Main St", "Downtown");
        ensureAdmin("AD1001", "Admin", "Two",   "admin2@xyz.com", "9876543211", "Delhi",  "Delhi",       "110001", "456 High St", "Uptown");
    }

    private void ensureAdmin(String userId, String first, String last, String email,
                             String mobile, String city, String state, String pin,
                             String street, String location) {
        if (credRepo.existsById(userId)) {
            UserCredentials cred = credRepo.findById(userId).get();
            if (!cred.getPassword().startsWith("$2a$") && !cred.getPassword().startsWith("$2b$")) {
                cred.setPassword(passwordEncoder.encode("admin123"));
                credRepo.save(cred);
                log.info("Re-encoded password for admin {}", userId);
            }
            return;
        }

        UserCredentials cred = UserCredentials.builder()
                .userId(userId)
                .password(passwordEncoder.encode("admin123"))
                .userType("A")
                .loginStatus(0)
                .build();

        UserProfile profile = UserProfile.builder()
                .userId(userId)
                .credentials(cred)
                .firstName(first)
                .lastName(last)
                .dateOfBirth(LocalDate.of(1990, 1, 1))
                .gender("Male")
                .street(street)
                .location(location)
                .city(city)
                .state(state)
                .pinCode(pin)
                .mobileNo(mobile)
                .emailId(email)
                .build();

        cred.setProfile(profile);
        credRepo.save(cred);
        log.info("Seeded admin account: {} (password: admin123)", userId);
    }
}
