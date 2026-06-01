package com.lnt.frs.service;

import com.lnt.frs.dto.*;

/**
 * User interface – com.lnt.frs.util (DD section 3.5)
 * login returns "A" (Admin), "C" (Customer), "FAIL", "INVALID"
 */
public interface UserService {
    String login(String userId, String password);  // "A" | "C" | "FAIL" | "INVALID"
    boolean logout(String userId);
    String changePassword(String userId, String oldPassword, String newPassword); // "SUCCESS" | "FAIL" | "INVALID"
    String register(RegisterRequest req);          // <userId> | "FAIL"
    UserProfileResponse getProfile(String userId);
}
