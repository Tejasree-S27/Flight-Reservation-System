package com.lnt.frs.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank @Size(min = 2, max = 20)
    public String firstName;

    @NotBlank @Size(min = 1, max = 20)
    public String lastName;

    @NotBlank @Size(min = 6, max = 50)
    public String password;

    @NotNull
    public LocalDate dateOfBirth;

    @NotBlank
    public String gender;

    @NotBlank @Size(max = 30)
    public String street;

    @NotBlank @Size(max = 20)
    public String location;

    @NotBlank @Size(max = 20)
    public String city;

    @NotBlank @Size(max = 20)
    public String state;

    @Size(max = 10)
    public String pinCode;

    @NotBlank @Pattern(regexp = "\\d{10}", message = "Mobile number must be 10 digits")
    public String mobileNo;

    @NotBlank @Email @Size(max = 30)
    public String emailId;
}
