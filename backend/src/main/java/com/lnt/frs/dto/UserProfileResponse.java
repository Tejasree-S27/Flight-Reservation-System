package com.lnt.frs.dto;

import lombok.*;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private String userId;
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private String gender;
    private String street;
    private String location;
    private String city;
    private String state;
    private String pinCode;
    private String mobileNo;
    private String emailId;
    private String userType;
}
