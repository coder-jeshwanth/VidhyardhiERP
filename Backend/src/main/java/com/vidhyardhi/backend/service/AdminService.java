package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.AddAdminRequest;
import com.vidhyardhi.backend.dto.UpdateAdminRequest;
import com.vidhyardhi.backend.dto.AdminResponseDto;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.entity.Admin;
import com.vidhyardhi.backend.entity.User;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.repository.AdminRepository;
import com.vidhyardhi.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private UserRepository userRepository;

    public ApiResponse getAdminDetails(String username) {
        Optional<User> userOptional = userRepository.findByEmailOrPhoneNumber(username, username);
        if (userOptional.isEmpty()) {
            return new ApiResponse(404, "User not found");
        }
        User user = userOptional.get();
        if (Boolean.TRUE.equals(user.getIsDeleted())) {
            return new ApiResponse(403, "User account has been deleted.");
        }
        if (Boolean.FALSE.equals(user.getIsActive())) {
            return new ApiResponse(403, "User account is inactive or blocked.");
        }
        Optional<Admin> adminOpt = adminRepository.findByUser(user);
        String idNo = adminOpt.map(Admin::getIdNo).orElse(null);
        AdminResponseDto dto = new AdminResponseDto(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getGender(),
                user.getDateOfBirth(),
                user.getPhoneNumber(),
                user.getEmail(),
                user.getIsActive(),
                idNo
        );
        return new ApiResponse(200, dto);
    }

    public ApiResponse getAllActiveAdmins() {
        List<Admin> admins = adminRepository.findAllNonDeletedAdmins();
        List<AdminResponseDto> dtos = admins.stream().map(admin -> {
            User user = admin.getUser();
            return new AdminResponseDto(
                    user != null ? user.getId() : null,
                    user != null ? user.getFirstName() : null,
                    user != null ? user.getLastName() : null,
                    user != null ? user.getGender() : null,
                    user != null ? user.getDateOfBirth() : null,
                    user != null ? user.getPhoneNumber() : null,
                    user != null ? user.getEmail() : null,
                    user != null ? user.getIsActive() : true,
                    admin.getIdNo()
            );
        }).collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }

    @Transactional
    public ApiResponse deleteUser(Long id) {
        // Try finding as User ID first
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setIsDeleted(true);
            user.setIsActive(false);
            userRepository.save(user);
            return new ApiResponse(200, "User deleted successfully");
        }

        // Try finding as Admin ID
        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            User user = admin.getUser();
            if (user != null) {
                user.setIsDeleted(true);
                user.setIsActive(false);
                userRepository.save(user);
            }
            return new ApiResponse(200, "User deleted successfully");
        }

        return new ApiResponse(404, "User not found");
    }

    @Transactional
    public ApiResponse createAdmin(AddAdminRequest request) {
        if (userRepository.findByEmailOrPhoneNumber(request.getEmail(), request.getPhoneNumber()).isPresent()) {
            return new ApiResponse(400, "User already exists");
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

    @Transactional
    public ApiResponse updateAdmin(Long adminId, UpdateAdminRequest request) {
        Optional<Admin> adminOptional = adminRepository.findByUserIdOrId(adminId);
        if (adminOptional.isEmpty()) {
            return new ApiResponse(404, "Admin not found");
        }
        
        Admin admin = adminOptional.get();
        User user = admin.getUser();
        
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getGender() != null) user.setGender(request.getGender());
        if (request.getDateOfBirth() != null) user.setDateOfBirth(request.getDateOfBirth());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
        if (request.getEmail() != null) user.setEmail(request.getEmail());
        if (request.getIsActive() != null) user.setIsActive(request.getIsActive());
        
        userRepository.save(user);

        return new ApiResponse(200, "admin updated successfully");
    }
}
