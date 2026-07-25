package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AssessmentRequest;
import com.vidhyardhi.backend.service.AssessmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/assessment")
public class AssessmentController {

    @Autowired
    private AssessmentService assessmentService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createAssessment(@RequestBody AssessmentRequest request) {
        ApiResponse response = assessmentService.createAssessment(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateAssessment(@PathVariable Long id, @RequestBody AssessmentRequest request) {
        ApiResponse response = assessmentService.updateAssessment(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping
    public ResponseEntity<Object> getAllAssessments() {
        ApiResponse response = assessmentService.getAllAssessments();
        return ResponseEntity.status(response.getStatusCode()).body(response.getData());
    }
}
