package com.vidhyardhi.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AssignmentSubmissionRequest;
import com.vidhyardhi.backend.dto.ComplaintMultipartRequest;
import com.vidhyardhi.backend.entity.StudentAssignment;
import com.vidhyardhi.backend.service.ComplaintService;
import com.vidhyardhi.backend.service.FeedbackService;
import com.vidhyardhi.backend.service.ParentService;
import com.vidhyardhi.backend.service.S3Service;

@RestController
@RequestMapping("/api/v1/parent")
public class ParentController {

    @Autowired
    private ParentService parentService;

    @Autowired
    private S3Service s3Service;

      @Autowired
    private ComplaintService complaintService;

      @Autowired
    private FeedbackService feedbackService;

    @GetMapping("/timetable")
    public ResponseEntity<ApiResponse> getStudentTimetable(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getStudentTimetable(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/academic-records")
    public ResponseEntity<ApiResponse> getAcademicRecords(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getAcademicRecords(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assessments")
    public ResponseEntity<ApiResponse> getStudentAssessments(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getStudentAssessments(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/subjects")
    public ResponseEntity<ApiResponse> getStudentSubjects(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getStudentSubjects(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assignments")
    public ResponseEntity<ApiResponse> getStudentAssignments(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId,
            @RequestParam(value = "subjectId", required = false) Long subjectId) {
        ApiResponse response = parentService.getStudentAssignments(authHeader, studentId, subjectId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping(value = "/assignments/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse> submitAssignment(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @ModelAttribute AssignmentSubmissionRequest request) {
        ApiResponse response = parentService.submitAssignment(authHeader, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assignments/download")
    public ResponseEntity<org.springframework.core.io.Resource> downloadSubmission(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId,
            @RequestParam("studentAssignmentId") Long studentAssignmentId) {
        try {
            StudentAssignment sa = parentService.getStudentAssignmentForDownload(authHeader, studentId, studentAssignmentId);
            byte[] fileBytes = s3Service.downloadFile(sa.getFileUrl());
            org.springframework.core.io.ByteArrayResource resource = new org.springframework.core.io.ByteArrayResource(fileBytes);
            
            String fileName = sa.getFileName() != null ? sa.getFileName() : "downloaded_file";
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .contentLength(fileBytes.length)
                    .body(resource);
        } catch (com.vidhyardhi.backend.exceptions.AssessmentException e) {
            throw e;
        } catch (Exception e) {
            throw new com.vidhyardhi.backend.exceptions.AssessmentException(500, "Download failed: " + e.getMessage());
        }
    }

    @GetMapping("/attendance/day")
    public ResponseEntity<ApiResponse> getDayAttendance(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId,
            @RequestParam("date") @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate date) {
        ApiResponse response = parentService.getStudentDayAttendance(authHeader, studentId, date);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/attendance/week")
    public ResponseEntity<ApiResponse> getWeekAttendance(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId,
            @RequestParam("startDate") @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate startDate,
            @RequestParam("endDate") @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate endDate) {
        ApiResponse response = parentService.getStudentWeekAttendance(authHeader, studentId, startDate, endDate);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/attendance/month")
    public ResponseEntity<ApiResponse> getMonthAttendance(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId,
            @RequestParam(value = "month", required = false) Integer month,
            @RequestParam(value = "year", required = false) Integer year) {
        if (month == null) month = java.time.LocalDate.now().getMonthValue();
        if (year == null) year = java.time.LocalDate.now().getYear();

        if (month < 1 || month > 12) {
            throw new com.vidhyardhi.backend.exceptions.MonthInvalidException("Invalid month, please enter between 1 to 12");
        }
        if (year != 2026) {
            throw new com.vidhyardhi.backend.exceptions.YearInvalidException("Please select the current year");
        }

        ApiResponse response = parentService.getStudentMonthAttendance(authHeader, studentId, month, year);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/attendance/subject-wise")
    public ResponseEntity<ApiResponse> getSubjectWiseAttendance(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getStudentSubjectWiseAttendance(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse> getParentDashboard(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getParentDashboard(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/assessments/schedule")
    public ResponseEntity<ApiResponse> getStudentAssessmentSchedule(
            @RequestHeader(value = "Authorization", required = true) String authHeader,
            @RequestParam("studentId") Long studentId) {
        ApiResponse response = parentService.getStudentAssessmentSchedule(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    // -------------------- COMPLAINT ENDPOINTS ----------------------------------------------------
    
    @PostMapping(value = {"/complaints"}, consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse> createComplaintMultipart(
            @RequestHeader("Authorization") String authHeader,
            @ModelAttribute ComplaintMultipartRequest request) {

        ApiResponse response = complaintService.createComplaint(authHeader, request, request.getImage1(), request.getImage2());
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping(value = {"/complaints"})
    public ResponseEntity<ApiResponse> getParentComplaints(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam(value = "studentId", required = false) Long studentId) {
        ApiResponse response = complaintService.getParentComplaints(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    // --- FEEDBACK ENDPOINTS ---
    @PostMapping("/feedback")
    public ResponseEntity<ApiResponse> createFeedback(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody com.vidhyardhi.backend.dto.FeedbackRequest request) {
        ApiResponse response = feedbackService.createFeedback(authHeader, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/feedback")
    public ResponseEntity<ApiResponse> getParentFeedback(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam(value = "studentId", required = false) Long studentId) {
        ApiResponse response = feedbackService.getParentFeedback(authHeader, studentId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}

