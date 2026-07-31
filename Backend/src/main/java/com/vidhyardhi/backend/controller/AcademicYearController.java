package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.AcademicYearRequest;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.service.AcademicYearService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/v1/admin/academic-year", "/api/v1/academic-year", "/api/v1/public/academic-year"})
public class AcademicYearController {

    @Autowired
    private AcademicYearService academicYearService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createAcademicYear(@RequestBody AcademicYearRequest request) {
        ApiResponse response = academicYearService.createAcademicYear(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateAcademicYear(@PathVariable Long id, @RequestBody AcademicYearRequest request) {
        ApiResponse response = academicYearService.updateAcademicYear(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllAcademicYears() {
        ApiResponse response = academicYearService.getAllAcademicYears();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
