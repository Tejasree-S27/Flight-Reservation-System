package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "frs_tbl_user_profile")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfile {

    @Id
    @Column(name = "user_id", length = 6)
    private String userId;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private UserCredentials credentials;

    @Column(name = "first_name", length = 20, nullable = false)
    private String firstName;

    @Column(name = "last_name", length = 20, nullable = false)
    private String lastName;

    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;

    @Column(name = "gender", length = 7, nullable = false)
    private String gender;

    @Column(name = "street", length = 30, nullable = false)
    private String street;

    @Column(name = "location", length = 20, nullable = false)
    private String location;

    @Column(name = "city", length = 20, nullable = false)
    private String city;

    @Column(name = "state", length = 20, nullable = false)
    private String state;

    @Column(name = "pin_code", length = 10)
    private String pinCode;

    @Column(name = "mobile_no", length = 10, nullable = false)
    private String mobileNo;

    @Column(name = "email_id", length = 30, nullable = false)
    private String emailId;
}
