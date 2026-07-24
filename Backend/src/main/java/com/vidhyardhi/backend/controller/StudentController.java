package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.StudentRequest;
import com.vidhyardhi.backend.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/student")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createStudent(@RequestBody StudentRequest request) {
        ApiResponse response = studentService.createStudent(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @RequestMapping(value = "/id/{id}", method = {RequestMethod.PUT, RequestMethod.POST})
    public ResponseEntity<ApiResponse> updateStudent(@PathVariable Long id, @RequestBody StudentRequest request) {
        ApiResponse response = studentService.updateStudent(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllStudents() {
        Map<String, Object> response = studentService.getAllStudents();
        return ResponseEntity.ok(response);
    }

    @GetMapping({"/class/{classId}", "/school-class/{classId}"})
    public ResponseEntity<Map<String, Object>> getStudentsByClass(@PathVariable Long classId) {
        Map<String, Object> response = studentService.getStudentsBySchoolClass(classId);
        return ResponseEntity.ok(response);
    }


    @DeleteMapping({"/id/{id}", "/{id}"})
    public ResponseEntity<ApiResponse> deleteStudent(@PathVariable Long id) {
        ApiResponse response = studentService.deleteStudent(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
