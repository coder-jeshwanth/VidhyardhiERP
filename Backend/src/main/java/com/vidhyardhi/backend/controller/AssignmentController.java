package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AssignmentRequest;
import com.vidhyardhi.backend.dto.UpdateAssignmentRequest;
import com.vidhyardhi.backend.service.AssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/v1/admin/assignments", "/api/v1/assignments"})
public class AssignmentController {

    @Autowired
    private AssignmentService assignmentService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> recordAssignment(@RequestBody AssignmentRequest request) {
        ApiResponse response = assignmentService.recordAssignment(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse> getOverview(
            @RequestParam(value = "academicYearId", required = false) Long academicYearId,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "subjectId", required = false) Long subjectId,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "teacherSubjectMappingId", required = false) Long teacherSubjectMappingId) {
        ApiResponse response = assignmentService.getOverview(academicYearId, classId, subjectId, status, teacherSubjectMappingId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateAssignment(
            @PathVariable("id") Long id,
            @RequestBody UpdateAssignmentRequest request) {
        ApiResponse response = assignmentService.updateAssignment(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}/toggle-accepting")
    public ResponseEntity<ApiResponse> toggleAccepting(@PathVariable("id") Long id) {
        ApiResponse response = assignmentService.toggleAccepting(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/id/{id}")
    public ResponseEntity<ApiResponse> deleteAssignment(@PathVariable("id") Long id) {
        ApiResponse response = assignmentService.deleteAssignment(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
