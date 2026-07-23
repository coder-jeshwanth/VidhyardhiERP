package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.TeacherRequest;
import com.vidhyardhi.backend.service.TeacherService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/teacher")
public class TeacherController {

    @Autowired
    private TeacherService teacherService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createTeacher(@RequestBody TeacherRequest request) {
        ApiResponse response = teacherService.createTeacher(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateTeacher(@PathVariable Long id, @RequestBody TeacherRequest request) {
        ApiResponse response = teacherService.updateTeacher(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllTeachers() {
        ApiResponse response = teacherService.getAllTeachers();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping({"/id/{id}", "/{id}"})
    public ResponseEntity<ApiResponse> deleteTeacher(@PathVariable Long id) {
        ApiResponse response = teacherService.deleteTeacher(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
