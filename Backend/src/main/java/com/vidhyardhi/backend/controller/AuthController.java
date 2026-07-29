package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.AddAdminRequest;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.SendOtpRequest;
import com.vidhyardhi.backend.dto.VerifyOtpRequest;
import com.vidhyardhi.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/add/admin")
    public ResponseEntity<ApiResponse> addAdmin(@Valid @RequestBody AddAdminRequest request) {
        ApiResponse response = authService.addAdmin(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/send-otp")
    public ResponseEntity<ApiResponse> sendOtp(@Valid @RequestBody SendOtpRequest request) {
        ApiResponse response = authService.sendOtp(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        ApiResponse response = authService.verifyOtp(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        ApiResponse response = authService.logout(authHeader);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
