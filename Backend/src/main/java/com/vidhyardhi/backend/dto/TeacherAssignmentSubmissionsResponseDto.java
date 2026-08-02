package com.vidhyardhi.backend.dto;

import java.util.List;

public class TeacherAssignmentSubmissionsResponseDto {

    private String className;
    private String subject;
    private String dueDate;
    private List<SubmissionDto> submissions;

    public TeacherAssignmentSubmissionsResponseDto() {}

    public TeacherAssignmentSubmissionsResponseDto(String className, String subject, String dueDate, List<SubmissionDto> submissions) {
        this.className = className;
        this.subject = subject;
        this.dueDate = dueDate;
        this.submissions = submissions;
    }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }

    public List<SubmissionDto> getSubmissions() { return submissions; }
    public void setSubmissions(List<SubmissionDto> submissions) { this.submissions = submissions; }

    public static class SubmissionDto {
        private Long studentId;
        private String studentName;
        private String rollNo;
        private String submittedDate;
        private String status;
        private String fileUrl;

        public SubmissionDto() {}

        public SubmissionDto(Long studentId, String studentName, String rollNo, String submittedDate, String status, String fileUrl) {
            this.studentId = studentId;
            this.studentName = studentName;
            this.rollNo = rollNo;
            this.submittedDate = submittedDate;
            this.status = status;
            this.fileUrl = fileUrl;
        }

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }

        public String getRollNo() { return rollNo; }
        public void setRollNo(String rollNo) { this.rollNo = rollNo; }

        public String getSubmittedDate() { return submittedDate; }
        public void setSubmittedDate(String submittedDate) { this.submittedDate = submittedDate; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public String getFileUrl() { return fileUrl; }
        public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }
    }
}
