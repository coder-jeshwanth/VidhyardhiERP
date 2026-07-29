package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.MarksRequest;
import com.vidhyardhi.backend.service.MarksService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/marks")
public class MarksController {

    @Autowired
    private MarksService marksService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createMark(@RequestBody MarksRequest request) {
        ApiResponse response = marksService.createMark(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/id/{id}")
    public ResponseEntity<ApiResponse> getMarkById(@PathVariable Long id) {
        ApiResponse response = marksService.getMarkById(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllMarks() {
        ApiResponse response = marksService.getAllMarks();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse> getMarksByFilter(
            @RequestParam(value = "studentId", required = false) Long studentId,
            @RequestParam(value = "assessmentId", required = false) Long assessmentId,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "subjectId", required = false) Long subjectId) {
        ApiResponse response = marksService.getMarksByFilter(studentId, assessmentId, classId, subjectId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/fetch-students")
    public ResponseEntity<ApiResponse> fetchStudentsWithMarksFilter(
            @RequestParam(value = "academicYearId", required = false) Long academicYearId,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "subjectId", required = false) Long subjectId,
            @RequestParam(value = "assessmentId", required = false) Long assessmentId) {
        ApiResponse response = marksService.fetchStudentsWithMarksFilter(academicYearId, classId, subjectId, assessmentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/student-reports")
    public ResponseEntity<ApiResponse> getStudentReportCards(
            @RequestParam(value = "academicYearId", required = false) Long academicYearId,
            @RequestParam(value = "classId", required = false) Long classId) {
        ApiResponse response = marksService.getStudentReportCards(academicYearId, classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateMark(@PathVariable Long id, @RequestBody MarksRequest request) {
        ApiResponse response = marksService.updateMark(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/id/{id}")
    public ResponseEntity<ApiResponse> deleteMark(@PathVariable Long id) {
        ApiResponse response = marksService.deleteMark(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}


