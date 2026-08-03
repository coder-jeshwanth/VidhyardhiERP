package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.AddAdminRequest;
import com.vidhyardhi.backend.dto.UpdateAdminRequest;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.vidhyardhi.backend.service.UserService;

import com.vidhyardhi.backend.service.SchoolClassService;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private UserService userService;

    @Autowired
    private SchoolClassService schoolClassService;

    @GetMapping({"/{classId}/subject-details", "/class/{classId}/subject-details", "/subject-details/{classId}"})
    public ResponseEntity<ApiResponse> getSubjectDetailsByClassId(@PathVariable Long classId) {
        ApiResponse response = schoolClassService.getSubjectsByClassId(classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getAdminDetails(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        ApiResponse response = userService.getUserDetails(authHeader);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllActiveAdmins() {
        ApiResponse response = adminService.getAllActiveAdmins();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createAdmin(@Valid @RequestBody AddAdminRequest request) {
        ApiResponse response = adminService.createAdmin(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateAdmin(@PathVariable Long id, @Valid @RequestBody UpdateAdminRequest request) {
        ApiResponse response = adminService.updateAdmin(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @Autowired
    private com.vidhyardhi.backend.service.ComplaintService complaintService;

    @Autowired
    private com.vidhyardhi.backend.service.FeedbackService feedbackService;

    @DeleteMapping({"/user/id/{id}", "/user/{id}", "/id/{id}", "/{id}"})
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable Long id) {
        ApiResponse response = adminService.deleteUser(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    // --- ADMIN COMPLAINT ENDPOINTS ---
    @GetMapping("/complaints")
    public ResponseEntity<ApiResponse> getAllComplaints() {
        ApiResponse response = complaintService.getAllComplaintsForAdmin();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping({"/complaints/{id}", "/complaints/{id}/status"})
    public ResponseEntity<ApiResponse> updateComplaintStatus(
            @PathVariable("id") Long complaintId,
            @RequestBody com.vidhyardhi.backend.dto.ComplaintStatusUpdateRequest request) {
        ApiResponse response = complaintService.updateComplaintStatus(complaintId, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    // --- ADMIN FEEDBACK ENDPOINTS ---
    @GetMapping("/feedback")
    public ResponseEntity<ApiResponse> getAllFeedback() {
        ApiResponse response = feedbackService.getAllFeedbackForAdmin();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping({"/feedback/{id}/acknowledge", "/feedback/{id}"})
    public ResponseEntity<ApiResponse> acknowledgeFeedback(
            @PathVariable("id") Long feedbackId,
            @RequestBody com.vidhyardhi.backend.dto.FeedbackAcknowledgementRequest request) {
        ApiResponse response = feedbackService.acknowledgeFeedback(feedbackId, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}

