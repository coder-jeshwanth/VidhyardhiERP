package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.service.ParentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/parent")
public class ParentController {

    @Autowired
    private ParentService parentService;

    @GetMapping("/timetable")
    public ResponseEntity<ApiResponse> getStudentTimetable(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getStudentTimetable(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/academic-records")
    public ResponseEntity<ApiResponse> getAcademicRecords(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getAcademicRecords(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assessments")
    public ResponseEntity<ApiResponse> getStudentAssessments(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getStudentAssessments(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
