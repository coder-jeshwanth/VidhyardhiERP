package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.service.TeacherConsoleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/teacher/console")
public class TeacherConsoleController {

    @Autowired
    private TeacherConsoleService teacherConsoleService;

    @GetMapping("/academic-years")
    public ResponseEntity<ApiResponse> getWorkedAcademicYears(
            @RequestHeader(value = "Authorization", required = true) String authHeader) {
        ApiResponse response = teacherConsoleService.getAcademicYears(authHeader);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/classes")
    public ResponseEntity<ApiResponse> getTeacherClasses(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam(value = "academicYearId", required = false) Long academicYearId) {
        ApiResponse response = teacherConsoleService.getClasses(authHeader, academicYearId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/class/{classId}/subjects")
    public ResponseEntity<ApiResponse> getClassSubjectsAndTeachers(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @PathVariable("classId") Long classId) {
        ApiResponse response = teacherConsoleService.getClassDetails(authHeader, classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
