package com.vidhyardhi.backend.dto;

import org.springframework.web.multipart.MultipartFile;

public class AssignmentSubmissionRequest {
    private Long studentId;
    private Long assignmentId;
    private MultipartFile file;
    private String driveLink;
    private String comments;

    public AssignmentSubmissionRequest() {}

    public AssignmentSubmissionRequest(Long studentId, Long assignmentId, MultipartFile file, String driveLink, String comments) {
        this.studentId = studentId;
        this.assignmentId = assignmentId;
        this.file = file;
        this.driveLink = driveLink;
        this.comments = comments;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getAssignmentId() { return assignmentId; }
    public void setAssignmentId(Long assignmentId) { this.assignmentId = assignmentId; }

    public MultipartFile getFile() { return file; }
    public void setFile(MultipartFile file) { this.file = file; }

    public String getDriveLink() { return driveLink; }
    public void setDriveLink(String driveLink) { this.driveLink = driveLink; }

    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }
}
