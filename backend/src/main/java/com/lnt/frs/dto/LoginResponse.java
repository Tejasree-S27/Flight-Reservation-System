package com.lnt.frs.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String userId;
    private String userType;
    private String firstName;
    private String lastName;
    private String emailId;
}
