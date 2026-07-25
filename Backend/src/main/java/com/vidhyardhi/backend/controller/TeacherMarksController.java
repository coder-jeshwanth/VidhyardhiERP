package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.TeacherAssignMarksRequest;
import com.vidhyardhi.backend.service.TeacherMarksService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/teacher/marks")
public class TeacherMarksController {

    @Autowired
    private TeacherMarksService teacherMarksService;

    @PostMapping("/assign/new")
    public ResponseEntity<ApiResponse> assignMarks(@RequestBody TeacherAssignMarksRequest request) {
        ApiResponse response = teacherMarksService.assignMarks(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
