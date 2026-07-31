package com.vidhyardhi.backend.controller;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AttendanceRequest;
import com.vidhyardhi.backend.dto.UpdateStudentAttendanceRequest;
import com.vidhyardhi.backend.service.AttendanceService;

@RestController
@RequestMapping({"/api/v1/attendance", "/api/v1/admin/attendance"})
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @PostMapping("/new")
    public ResponseEntity<ApiResponse> recordAttendance(@RequestBody AttendanceRequest request) {
        ApiResponse response = attendanceService.recordAttendance(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<ApiResponse> updateAttendance(@PathVariable("id") Long id, @RequestBody AttendanceRequest request) {
        ApiResponse response = attendanceService.updateAttendance(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse> getHistory(
            @RequestParam("classId") Long classId,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        ApiResponse response = attendanceService.getHistory(classId, date);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse> getOverview(
            @RequestParam(value = "academicYearId", required = false) Long academicYearId,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        ApiResponse response = attendanceService.getOverview(academicYearId, classId, date);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/timetable-overview")
    public ResponseEntity<ApiResponse> getTimetableAttendanceOverview(
            @RequestParam("academicYearId") Long academicYearId,
            @RequestParam("classId") Long classId,
            @RequestParam("classSectionSubjectId") Long classSectionSubjectId,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        ApiResponse response = attendanceService.getTimetableAttendanceOverview(academicYearId, classId, classSectionSubjectId, date);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/student-status")
    public ResponseEntity<ApiResponse> updateStudentAttendanceStatus(@RequestBody UpdateStudentAttendanceRequest request) {
        ApiResponse response = attendanceService.updateStudentAttendanceStatus(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
