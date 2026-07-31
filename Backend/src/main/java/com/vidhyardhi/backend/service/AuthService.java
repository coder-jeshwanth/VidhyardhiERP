package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.AddAdminRequest;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.SendOtpRequest;
import com.vidhyardhi.backend.dto.VerifyOtpRequest;
import com.vidhyardhi.backend.entity.Admin;
import com.vidhyardhi.backend.entity.Otp;
import com.vidhyardhi.backend.entity.User;
import com.vidhyardhi.backend.enums.OtpType;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.repository.AdminRepository;
import com.vidhyardhi.backend.repository.OtpRepository;
import com.vidhyardhi.backend.repository.TokenRepository;
import com.vidhyardhi.backend.repository.UserRepository;
import com.vidhyardhi.backend.util.JwtUtil;
import com.vidhyardhi.backend.util.OtpUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private OtpRepository otpRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private TokenRepository tokenRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Transactional
    public ApiResponse addAdmin(AddAdminRequest request) {
        if (userRepository.findByEmailOrPhoneNumber(request.getEmail(), request.getPhoneNumber()).isPresent()) {
            return new ApiResponse(400, "User with this email or phone number already exists.");
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setGender(request.getGender());
        user.setDateOfBirth(request.getDateOfBirth());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setEmail(request.getEmail());
        user.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        user.setRole(Role.Admin);
        
        user = userRepository.save(user);

        Admin admin = new Admin();
        admin.setUser(user);
        admin.setIdNo("ADM-" + System.currentTimeMillis());
        
        adminRepository.save(admin);

        return new ApiResponse(200, "admin created successfully");
    }

    public ApiResponse sendOtp(SendOtpRequest request) {
        String identifier = request.getIdentifier();

        Optional<User> userOptional = userRepository.findByEmailOrPhoneNumber(identifier, identifier);
        boolean isSignUp = false;
        
        if (userOptional.isEmpty()) {
            isSignUp = true;
        } else {
            User user = userOptional.get();
            if (Boolean.TRUE.equals(user.getIsDeleted())) {
                return new ApiResponse(403, "User account has been deleted.");
            }
            if (Boolean.FALSE.equals(user.getIsActive())) {
                return new ApiResponse(403, "User account is inactive or blocked.");
            }
        }

        OtpType otpType = identifier.contains("@") ? OtpType.email : OtpType.phone_number;
        Integer otpCode = OtpUtil.generateOtp();

        Otp otp = new Otp();
        otp.setAttempt(1);
        otp.setCreatedAt(LocalDateTime.now());
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(10)); // 10 min expiration
        otp.setIsVerified(false);
        otp.setOtpType(otpType);
        otp.setTargetValue(identifier);
        otp.setOtpCode(otpCode);
        
        otpRepository.save(otp);

        notificationService.sendOtp(identifier, otpCode, isSignUp);

        return new ApiResponse(200, "otp has been sent successfully");
    }

    public ApiResponse verifyOtp(VerifyOtpRequest request) {
        String identifier = request.getIdentifier();
        Integer otpCode = request.getOtp();

        Optional<User> userOptional = userRepository.findByEmailOrPhoneNumber(identifier, identifier);
        
        if (userOptional.isEmpty()) {
            Optional<Otp> otpOptional = otpRepository.findTopByTargetValueOrderByCreatedAtDesc(identifier);
            if (otpOptional.isEmpty()) {
                return new ApiResponse(400, "No OTP found for this identifier.");
            }

            Otp otp = otpOptional.get();

            if (otp.getIsVerified()) {
                return new ApiResponse(400, "OTP has already been verified.");
            }

            if (LocalDateTime.now().isAfter(otp.getExpiresAt())) {
                return new ApiResponse(400, "OTP has expired.");
            }

            if (!otp.getOtpCode().equals(otpCode)) {
                otp.setAttempt(otp.getAttempt() + 1);
                otpRepository.save(otp);
                return new ApiResponse(400, "Invalid OTP.");
            }

            otp.setIsVerified(true);
            otpRepository.save(otp);

            return new ApiResponse(200, "otp has been verified");
        }

        User user = userOptional.get();
        if (Boolean.TRUE.equals(user.getIsDeleted())) {
            return new ApiResponse(403, "User account has been deleted.");
        }
        if (Boolean.FALSE.equals(user.getIsActive())) {
            return new ApiResponse(403, "User account is inactive or blocked.");
        }

        Optional<Otp> otpOptional = otpRepository.findTopByTargetValueOrderByCreatedAtDesc(identifier);
        if (otpOptional.isEmpty()) {
            return new ApiResponse(400, "No OTP found for this identifier.");
        }

        Otp otp = otpOptional.get();

        if (otp.getIsVerified()) {
            return new ApiResponse(400, "OTP has already been verified.");
        }

        if (LocalDateTime.now().isAfter(otp.getExpiresAt())) {
            return new ApiResponse(400, "OTP has expired.");
        }

        if (!otp.getOtpCode().equals(otpCode)) {
            otp.setAttempt(otp.getAttempt() + 1);
            otpRepository.save(otp);
            return new ApiResponse(400, "Invalid OTP.");
        }

        otp.setIsVerified(true);
        otpRepository.save(otp);

        // Generate JWT Token
        String jwtToken = jwtUtil.generateToken(identifier, user.getRole().name());

        // Save Token in database
        com.vidhyardhi.backend.entity.Token tokenEntity = new com.vidhyardhi.backend.entity.Token();
        tokenEntity.setAccessToken(jwtToken);
        tokenEntity.setCreatedAt(LocalDateTime.now());
        // assuming 1 year expiration as per properties
        tokenEntity.setExpiresAt(LocalDateTime.now().plusYears(1)); 
        tokenEntity.setLoggedOut(false);
        tokenRepository.save(tokenEntity);

        return new ApiResponse(200, "otp has been verified", user.getRole().name(), jwtToken, user.getFirstName(), user.getLastName());
    }

    @Transactional
    public ApiResponse logout(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String jwtToken = authHeader.substring(7).trim();
            Optional<com.vidhyardhi.backend.entity.Token> tokenOpt = tokenRepository.findByAccessToken(jwtToken);
            if (tokenOpt.isPresent()) {
                com.vidhyardhi.backend.entity.Token token = tokenOpt.get();
                token.setLoggedOut(true);
                tokenRepository.save(token);
            }
        }
        return new ApiResponse(200, "Logged out successfully");
    }
}
