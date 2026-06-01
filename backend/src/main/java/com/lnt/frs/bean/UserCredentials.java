package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "frs_tbl_user_credentials")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserCredentials {

    @Id
    @Column(name = "user_id", length = 6)
    private String userId;

    @Column(name = "password", length = 100, nullable = false)
    private String password;

    /** 'A' = Administrator, 'C' = Customer */
    @Column(name = "user_type", length = 1, nullable = false)
    private String userType;

    /** 0 = logged-out, 1 = logged-in */
    @Column(name = "login_status", nullable = false)
    private int loginStatus;

    @OneToOne(mappedBy = "credentials", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private UserProfile profile;
}
