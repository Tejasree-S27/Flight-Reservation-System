package com.lnt.frs.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PassengerResponse {
    private Long id;
    private String name;
    private String gender;
    private int age;
    private String seatNo;
}
