package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.SubjectRequest;
import com.vidhyardhi.backend.service.SubjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/subject")
public class SubjectController {

    @Autowired
    private SubjectService subjectService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> createSubject(@RequestBody SubjectRequest request) {
        ApiResponse response = subjectService.createSubject(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @RequestMapping(value = "/id/{id}", method = {RequestMethod.PUT, RequestMethod.POST})
    public ResponseEntity<ApiResponse> updateSubject(@PathVariable Long id, @RequestBody SubjectRequest request) {
        ApiResponse response = subjectService.updateSubject(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/id/{id}")
    public ResponseEntity<ApiResponse> getSubjectById(@PathVariable Long id) {
        ApiResponse response = subjectService.getSubjectById(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllSubjects() {
        ApiResponse response = subjectService.getAllSubjects();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/id/{id}")
    public ResponseEntity<ApiResponse> deleteSubject(@PathVariable Long id) {
        ApiResponse response = subjectService.deleteSubject(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<ApiResponse> getSubjectsByClassId(@PathVariable Long classId) {
        ApiResponse response = subjectService.getSubjectsByClassId(classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/by-class/{classId}")
    public ResponseEntity<ApiResponse> getSubjectsByClassIdAlias(@PathVariable Long classId) {
        ApiResponse response = subjectService.getSubjectsByClassId(classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
