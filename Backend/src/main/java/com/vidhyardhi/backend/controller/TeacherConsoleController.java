package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AttendanceRequest;
import com.vidhyardhi.backend.dto.UpdateStudentAttendanceRequest;
import com.vidhyardhi.backend.service.TeacherConsoleService;
import com.vidhyardhi.backend.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/teacher/console")
public class TeacherConsoleController {

    @Autowired
    private TeacherConsoleService teacherConsoleService;

    @Autowired
    private AttendanceService attendanceService;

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

    @GetMapping("/students/overview")
    public ResponseEntity<ApiResponse> getStudentsOverview(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam(value = "academicYearId", required = false) Long academicYearId) {
        ApiResponse response = teacherConsoleService.getStudentsOverview(authHeader, academicYearId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/students/class/{classId}/roster")
    public ResponseEntity<ApiResponse> getClassStudentRoster(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @PathVariable("classId") Long classId) {
        ApiResponse response = teacherConsoleService.getClassStudentRoster(authHeader, classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/students/{studentId}/details")
    public ResponseEntity<ApiResponse> getStudentDetails(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @PathVariable("studentId") Long studentId) {
        ApiResponse response = teacherConsoleService.getStudentDetails(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    // --- Teacher Console Attendance Endpoints ---

    @PostMapping("/attendance/new")
    public ResponseEntity<ApiResponse> recordAttendance(@RequestBody AttendanceRequest request) {
        ApiResponse response = attendanceService.recordAttendance(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/attendance/id/{id}")
    public ResponseEntity<ApiResponse> updateAttendance(@PathVariable("id") Long id, @RequestBody AttendanceRequest request) {
        ApiResponse response = attendanceService.updateAttendance(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/attendance/history")
    public ResponseEntity<ApiResponse> getHistory(
            @RequestParam("classId") Long classId,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        ApiResponse response = attendanceService.getHistory(classId, date);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/attendance/overview")
    public ResponseEntity<ApiResponse> getOverview(
            @RequestParam(value = "academicYearId", required = false) Long academicYearId,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        ApiResponse response = attendanceService.getOverview(academicYearId, classId, date);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/attendance/timetable-overview")
    public ResponseEntity<ApiResponse> getTimetableAttendanceOverview(
            @RequestParam("academicYearId") Long academicYearId,
            @RequestParam("classId") Long classId,
            @RequestParam("classSectionSubjectId") Long classSectionSubjectId,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        ApiResponse response = attendanceService.getTimetableAttendanceOverview(academicYearId, classId, classSectionSubjectId, date);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/attendance/student-status")
    public ResponseEntity<ApiResponse> updateStudentAttendanceStatus(@RequestBody UpdateStudentAttendanceRequest request) {
        ApiResponse response = attendanceService.updateStudentAttendanceStatus(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assessments")
    public ResponseEntity<ApiResponse> getScheduledAssessments(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam(value = "academicYearId", required = false) Long academicYearId,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "subjectId", required = false) Long subjectId) {
        ApiResponse response = teacherConsoleService.getAssessments(authHeader, academicYearId, classId, subjectId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
