package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.SchoolClassRequest;
import com.vidhyardhi.backend.service.SchoolClassService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/class-name")
public class SchoolClassController {

    @Autowired
    private SchoolClassService schoolClassService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createSchoolClass(@RequestBody SchoolClassRequest request) {
        ApiResponse response = schoolClassService.createSchoolClass(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateSchoolClass(@PathVariable Long id, @RequestBody SchoolClassRequest request) {
        ApiResponse response = schoolClassService.updateSchoolClass(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllSchoolClasses() {
        ApiResponse response = schoolClassService.getAllSchoolClasses();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse> getSchoolClassSummary(@RequestParam(required = false) Long academicYearId) {
        ApiResponse response = schoolClassService.getSchoolClassSummary(academicYearId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping({"/{classId}/subjects", "/{classId}/subject-details", "/subject-details/{classId}"})
    public ResponseEntity<ApiResponse> getSubjectsByClassId(@PathVariable Long classId) {
        ApiResponse response = schoolClassService.getSubjectsByClassId(classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
