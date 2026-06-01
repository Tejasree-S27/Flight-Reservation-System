package com.lnt.frs.servlet;

import com.lnt.frs.dao.UserCredentialsRepository;
import com.lnt.frs.dao.UserProfileRepository;
import com.lnt.frs.dto.*;
import com.lnt.frs.service.UserService;
import com.lnt.frs.util.JwtUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final UserCredentialsRepository credRepo;
    private final UserProfileRepository profileRepo;
    private final JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        String result = userService.login(req.userId, req.password);
        if ("INVALID".equals(result) || "FAIL".equals(result)) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.fail("Invalid user ID or password"));
        }
        UserProfileResponse profile = userService.getProfile(req.userId);
        String token = jwtUtil.generateToken(req.userId, result);
        LoginResponse response = LoginResponse.builder()
                .token(token)
                .userId(req.userId)
                .userType(result)
                .firstName(profile != null ? profile.getFirstName() : null)
                .lastName(profile != null ? profile.getLastName() : null)
                .emailId(profile != null ? profile.getEmailId() : null)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        String result = userService.register(req);
        if ("FAIL".equals(result)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.fail("Registration failed. Please try again."));
        }
        return ResponseEntity.ok(ApiResponse.success(
                "Registration successful. Your User ID is: " + result, result));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@AuthenticationPrincipal String userId) {
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.fail("Not authenticated"));
        }
        boolean ok = userService.logout(userId);
        return ok
                ? ResponseEntity.ok(ApiResponse.success("Logout successful", null))
                : ResponseEntity.badRequest().body(ApiResponse.fail("Logout failed"));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@AuthenticationPrincipal String userId,
                                            @Valid @RequestBody ChangePasswordRequest req) {
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.fail("Not authenticated"));
        }
        String result = userService.changePassword(userId, req.oldPassword, req.newPassword);
        return switch (result) {
            case "SUCCESS" -> ResponseEntity.ok(ApiResponse.success("Password changed successfully", null));
            case "INVALID" -> ResponseEntity.badRequest().body(ApiResponse.fail("Old password is incorrect"));
            default -> ResponseEntity.badRequest().body(ApiResponse.fail("Password change failed"));
        };
    }

    @GetMapping("/profile")
    public ResponseEntity<?> profile(@AuthenticationPrincipal String userId) {
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.fail("Not authenticated"));
        }
        UserProfileResponse profile = userService.getProfile(userId);
        if (profile == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.success("OK", profile));
    }
}
