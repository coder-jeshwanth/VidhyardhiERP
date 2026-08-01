package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.AddAdminRequest;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.ParentStudentDto;
import com.vidhyardhi.backend.dto.SendOtpRequest;
import com.vidhyardhi.backend.dto.VerifyOtpRequest;
import com.vidhyardhi.backend.entity.Admin;
import com.vidhyardhi.backend.entity.Otp;
import com.vidhyardhi.backend.entity.Parent;
import com.vidhyardhi.backend.entity.Student;
import com.vidhyardhi.backend.entity.User;
import com.vidhyardhi.backend.enums.OtpType;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.repository.AdminRepository;
import com.vidhyardhi.backend.repository.OtpRepository;
import com.vidhyardhi.backend.repository.ParentRepository;
import com.vidhyardhi.backend.repository.TokenRepository;
import com.vidhyardhi.backend.repository.UserRepository;
import com.vidhyardhi.backend.util.JwtUtil;
import com.vidhyardhi.backend.util.OtpUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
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
    private ParentRepository parentRepository;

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
            // Check if identifier belongs to a Parent in the parent table
            List<Parent> parents = parentRepository.findByEmailOrPhoneNumber(identifier, identifier);
            if (parents.isEmpty()) {
                isSignUp = true;
            }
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

        // 1. Look up OTP by targetValue and exact otpCode (ordering by id DESC to get the latest attempt)
        Optional<Otp> matchingOtpOpt = otpRepository.findTopByTargetValueAndOtpCodeOrderByIdDesc(identifier, otpCode);
        Otp otpToVerify = null;

        if (matchingOtpOpt.isPresent()) {
            Otp candidate = matchingOtpOpt.get();
            if (Boolean.TRUE.equals(candidate.getIsVerified())) {
                return new ApiResponse(400, "OTP has already been verified.");
            }
            if (LocalDateTime.now().isAfter(candidate.getExpiresAt())) {
                return new ApiResponse(400, "OTP has expired.");
            }
            otpToVerify = candidate;
        } else {
            // 2. Fallback: Look up latest OTP record by id DESC for error reporting
            Optional<Otp> latestOtpOpt = otpRepository.findTopByTargetValueOrderByIdDesc(identifier);
            if (latestOtpOpt.isEmpty()) {
                return new ApiResponse(400, "No OTP found for this identifier.");
            }
            Otp latestOtp = latestOtpOpt.get();
            if (Boolean.TRUE.equals(latestOtp.getIsVerified())) {
                return new ApiResponse(400, "OTP has already been verified.");
            }
            if (LocalDateTime.now().isAfter(latestOtp.getExpiresAt())) {
                return new ApiResponse(400, "OTP has expired.");
            }
            latestOtp.setAttempt(latestOtp.getAttempt() + 1);
            otpRepository.save(latestOtp);
            return new ApiResponse(400, "Invalid OTP.");
        }

        List<Parent> parents = parentRepository.findByEmailOrPhoneNumber(identifier, identifier);

        if (userOptional.isEmpty()) {
            if (!parents.isEmpty()) {
                otpToVerify.setIsVerified(true);
                otpRepository.save(otpToVerify);

                // Generate JWT Token for Parent
                String jwtToken = jwtUtil.generateToken(identifier, Role.Parent.name());

                // Save Token in database
                com.vidhyardhi.backend.entity.Token tokenEntity = new com.vidhyardhi.backend.entity.Token();
                tokenEntity.setAccessToken(jwtToken);
                tokenEntity.setCreatedAt(LocalDateTime.now());
                tokenEntity.setExpiresAt(LocalDateTime.now().plusYears(1)); 
                tokenEntity.setLoggedOut(false);
                tokenRepository.save(tokenEntity);

                // Build parent's students list
                String parentName = "Parent";
                List<ParentStudentDto> studentDtos = new ArrayList<>();
                for (Parent p : parents) {
                    if (p.getParentName() != null && !p.getParentName().trim().isEmpty()) {
                        parentName = p.getParentName().trim();
                    }
                    Student student = p.getStudent();
                    if (student != null) {
                        String stName = "Student " + student.getId();
                        if (student.getUser() != null) {
                            String fName = student.getUser().getFirstName() != null ? student.getUser().getFirstName() : "";
                            String lName = student.getUser().getLastName() != null ? student.getUser().getLastName() : "";
                            stName = (fName + " " + lName).trim();
                        }
                        String className = "N/A";
                        if (student.getSchoolClass() != null) {
                            className = student.getSchoolClass().getName();
                        }
                        studentDtos.add(new ParentStudentDto(student.getId(), stName, className));
                    }
                }

                ApiResponse response = new ApiResponse(200, "otp has been verified", Role.Parent.name(), jwtToken, parentName, "");
                response.setStudents(studentDtos);
                return response;
            }

            otpToVerify.setIsVerified(true);
            otpRepository.save(otpToVerify);
            return new ApiResponse(200, "otp has been verified");
        }

        User user = userOptional.get();
        if (Boolean.TRUE.equals(user.getIsDeleted())) {
            return new ApiResponse(403, "User account has been deleted.");
        }
        if (Boolean.FALSE.equals(user.getIsActive())) {
            return new ApiResponse(403, "User account is inactive or blocked.");
        }

        otpToVerify.setIsVerified(true);
        otpRepository.save(otpToVerify);

        // Generate JWT Token
        String jwtToken = jwtUtil.generateToken(identifier, user.getRole().name());

        // Save Token in database
        com.vidhyardhi.backend.entity.Token tokenEntity = new com.vidhyardhi.backend.entity.Token();
        tokenEntity.setAccessToken(jwtToken);
        tokenEntity.setCreatedAt(LocalDateTime.now());
        tokenEntity.setExpiresAt(LocalDateTime.now().plusYears(1)); 
        tokenEntity.setLoggedOut(false);
        tokenRepository.save(tokenEntity);

        ApiResponse response = new ApiResponse(200, "otp has been verified", user.getRole().name(), jwtToken, user.getFirstName(), user.getLastName());

        // If the existing user is a Parent or identifier exists in parent table, attach students array as well
        if (user.getRole() == Role.Parent || !parents.isEmpty()) {
            List<ParentStudentDto> studentDtos = new ArrayList<>();
            for (Parent p : parents) {
                Student student = p.getStudent();
                if (student != null) {
                    String stName = "Student " + student.getId();
                    if (student.getUser() != null) {
                        String fName = student.getUser().getFirstName() != null ? student.getUser().getFirstName() : "";
                        String lName = student.getUser().getLastName() != null ? student.getUser().getLastName() : "";
                        stName = (fName + " " + lName).trim();
                    }
                    String className = "N/A";
                    if (student.getSchoolClass() != null) {
                        className = student.getSchoolClass().getName();
                    }
                    studentDtos.add(new ParentStudentDto(student.getId(), stName, className));
                }
            }
            response.setStudents(studentDtos);
        }

        return response;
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
