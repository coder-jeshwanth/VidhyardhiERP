package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.service.AdminDashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
public class AdminDashboardController {

    @Autowired
    private AdminDashboardService adminDashboardService;

    @GetMapping
    public ResponseEntity<ApiResponse> getDashboardData(
            @RequestHeader(value = "Authorization", required = true) String authHeader) {
        ApiResponse response = adminDashboardService.getDashboardData(authHeader);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
