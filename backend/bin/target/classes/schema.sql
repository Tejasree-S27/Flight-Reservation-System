CREATE TABLE IF NOT EXISTS frs_id_seq (
    seq_name VARCHAR(20) NOT NULL PRIMARY KEY,
    next_val BIGINT       NOT NULL DEFAULT 1000
);

INSERT IGNORE INTO frs_id_seq (seq_name, next_val) VALUES
    ('user', 1000),
    ('flight', 1000),
    ('route', 1000),
    ('schedule', 1000),
    ('reservation', 1000);

INSERT IGNORE INTO frs_tbl_flight (flight_id, flight_name, seating_capacity, reservation_capacity) VALUES
    ('AI1000','Air India 101',180,150),
    ('IN1001','IndiGo 202',200,170),
    ('SP1002','SpiceJet 303',160,140);

INSERT IGNORE INTO frs_tbl_route (route_id, source, destination, distance, fare) VALUES
    ('MUDE1000','Mumbai','Delhi',1400,2.5),
    ('DEBA1001','Delhi','Bangalore',2150,2.2),
    ('MUCH1002','Mumbai','Chennai',1338,2.3),
    ('DEHY1003','Delhi','Hyderabad',1575,2.1),
    ('BACH1004','Bangalore','Chennai',350,3.0);

INSERT IGNORE INTO frs_tbl_schedule
    (schedule_id, flight_id, route_id, travel_duration, available_days, departure_time) VALUES
    ('MUDE2000','AI1000','MUDE1000',3,'Mon,Wed,Fri,Sun','06:00'),
    ('DEBA2001','IN1001','DEBA1001',4,'Tue,Thu,Sat','08:30'),
    ('MUCH2002','SP1002','MUCH1002',2,'Mon,Tue,Wed,Thu,Fri','10:00'),
    ('DEHY2003','AI1000','DEHY1003',3,'Mon,Wed,Fri','14:00'),
    ('BACH2004','IN1001','BACH1004',1,'Mon,Tue,Wed,Thu,Fri,Sat,Sun','07:00');

INSERT IGNORE INTO frs_tbl_credit_card (credit_card_number, valid_from, valid_to, credit_balance, user_id) VALUES
    ('4111111111111111','01/2023','12/2026',50000.00,NULL),
    ('4111111111111112','01/2023','12/2026',75000.00,NULL),
    ('4111111111111113','06/2022','06/2027',100000.00,NULL),
    ('4111111111111114','03/2023','03/2027',25000.00,NULL),
    ('4111111111111115','08/2023','08/2027',60000.00,NULL),
    ('4111111111111116','11/2022','11/2026',80000.00,NULL),
    ('4111111111111117','02/2023','02/2028',45000.00,NULL),
    ('4111111111111118','05/2023','05/2027',90000.00,NULL),
    ('4111111111111119','07/2023','07/2027',35000.00,NULL),
    ('4111111111111120','09/2023','09/2026',55000.00,NULL);
