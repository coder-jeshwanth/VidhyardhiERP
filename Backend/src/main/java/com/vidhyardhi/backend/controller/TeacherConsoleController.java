package com.vidhyardhi.backend.controller;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AttendanceRequest;
import com.vidhyardhi.backend.dto.TeacherConsoleSaveMarksRequest;
import com.vidhyardhi.backend.dto.UpdateStudentAttendanceRequest;
import com.vidhyardhi.backend.service.AttendanceService;
import com.vidhyardhi.backend.service.TeacherConsoleService;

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

    // --- Teacher  Attendance Endpoints ---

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

//    -----------------------ASSESSMENT-------------------------
    @GetMapping("/assessments")
    public ResponseEntity<ApiResponse> getScheduledAssessments(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam(value = "academicYearId", required = false) Long academicYearId) {
        ApiResponse response = teacherConsoleService.getAssessments(authHeader, academicYearId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

//    -------------------------MARKS-----------------------------
    @GetMapping("/marks")
    public ResponseEntity<ApiResponse> getStudentMarks(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("academicYearId") Long academicYearId,
            @RequestParam("classId") Long classId,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam("assessmentId") Long assessmentId) {
        ApiResponse response = teacherConsoleService.getMarks(authHeader, academicYearId, classId, subjectId, assessmentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/marks/save")
    public ResponseEntity<ApiResponse> saveStudentMarks(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestBody TeacherConsoleSaveMarksRequest request) {
        ApiResponse response = teacherConsoleService.saveMarks(authHeader, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    // ------------------------ASSIGNMENTS------------------------
    @GetMapping("/assignments")
    public ResponseEntity<ApiResponse> getTeacherAssignments(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("academicYearId") Long academicYearId,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "subjectId", required = false) Long subjectId,
            @RequestParam(value = "status", required = false) String status) {
        ApiResponse response = teacherConsoleService.getAssignments(authHeader, academicYearId, classId, subjectId, status);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/assignments/new")
    public ResponseEntity<ApiResponse> createTeacherAssignment(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestBody com.vidhyardhi.backend.dto.AssignmentRequest request) {
        ApiResponse response = teacherConsoleService.createAssignment(authHeader, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/assignments/id/{id}")
    public ResponseEntity<ApiResponse> updateTeacherAssignment(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @PathVariable("id") Long assignmentId,
            @RequestBody com.vidhyardhi.backend.dto.UpdateAssignmentRequest request) {
        ApiResponse response = teacherConsoleService.updateAssignment(authHeader, assignmentId, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/assignments/id/{id}")
    public ResponseEntity<ApiResponse> deleteTeacherAssignment(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @PathVariable("id") Long assignmentId) {
        ApiResponse response = teacherConsoleService.deleteAssignment(authHeader, assignmentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assignments/id/{id}/submissions")
    public ResponseEntity<ApiResponse> getAssignmentSubmissions(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @PathVariable("id") Long assignmentId) {
        ApiResponse response = teacherConsoleService.getAssignmentSubmissions(authHeader, assignmentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/timetable")
    public ResponseEntity<ApiResponse> getTimetable(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("academicYearId") Long academicYearId,
            @RequestParam("mode") String mode) {
        ApiResponse response = teacherConsoleService.getTimetable(authHeader, academicYearId, mode);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assessments/timetable")
    public ResponseEntity<ApiResponse> getAssessmentTimetable(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("assessmentId") Long assessmentId,
            @RequestParam("classId") Long classId) {
        ApiResponse response = teacherConsoleService.getAssessmentTimetable(authHeader, assessmentId, classId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse> getDashboardData(
            @RequestHeader(value = "Authorization", required = true) String authHeader) {
        ApiResponse response = teacherConsoleService.getDashboardData(authHeader);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}

