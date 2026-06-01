package com.lnt.frs.bean;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "frs_tbl_credit_card")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreditCard {

    @Id
    @Column(name = "credit_card_number", length = 16)
    private String creditCardNumber;

    @Column(name = "valid_from", length = 7, nullable = false)
    private String validFrom;

    @Column(name = "valid_to", length = 7, nullable = false)
    private String validTo;

    @Column(name = "credit_balance", nullable = false)
    private double creditBalance;

    @Column(name = "user_id", length = 6)
    private String userId;
}
