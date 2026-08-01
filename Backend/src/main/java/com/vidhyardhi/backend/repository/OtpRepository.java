package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Otp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<Otp, Long> {
    Optional<Otp> findTopByTargetValueOrderByCreatedAtDesc(String targetValue);
    Optional<Otp> findTopByTargetValueOrderByIdDesc(String targetValue);
    Optional<Otp> findTopByTargetValueAndOtpCodeOrderByIdDesc(String targetValue, Integer otpCode);
}
