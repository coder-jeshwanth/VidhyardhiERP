package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.ClassSectionRequest;
import com.vidhyardhi.backend.service.ClassSectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/class-section")
public class ClassSectionController {

    @Autowired
    private ClassSectionService classSectionService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createClassSection(@RequestBody ClassSectionRequest request) {
        ApiResponse response = classSectionService.createClassSection(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateClassSection(@PathVariable Long id, @RequestBody ClassSectionRequest request) {
        ApiResponse response = classSectionService.updateClassSection(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllClassSections() {
        ApiResponse response = classSectionService.getAllClassSections();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
