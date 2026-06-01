package com.lnt.frs.dao;
import com.lnt.frs.bean.CreditCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
@Repository
public interface CreditCardRepository extends JpaRepository<CreditCard, String> {
    Optional<CreditCard> findByCreditCardNumberAndUserId(String cardNumber, String userId);
    Optional<CreditCard> findByCreditCardNumber(String cardNumber);
}
