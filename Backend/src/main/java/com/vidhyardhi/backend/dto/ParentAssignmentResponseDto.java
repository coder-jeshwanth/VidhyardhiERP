package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ParentAssignmentResponseDto {

    private Long id;
    private String subject;
    private String title;

    @JsonProperty("due_date")
    private LocalDate dueDate;

    private String status;

    @JsonProperty("submission_data")
    private SubmissionDataDto submissionData;

    public ParentAssignmentResponseDto() {}

    public ParentAssignmentResponseDto(Long id, String subject, String title, LocalDate dueDate, String status, SubmissionDataDto submissionData) {
        this.id = id;
        this.subject = subject;
        this.title = title;
        this.dueDate = dueDate;
        this.status = status;
        this.submissionData = submissionData;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public SubmissionDataDto getSubmissionData() { return submissionData; }
    public void setSubmissionData(SubmissionDataDto submissionData) { this.submissionData = submissionData; }

    public static class SubmissionDataDto {
        @JsonProperty("file_url")
        private String fileUrl;

        @JsonProperty("file_name")
        private String fileName;

        @JsonProperty("file_size")
        private String fileSize;

        @JsonProperty("drive_link")
        private String driveLink;

        @JsonProperty("submitted_on")
        private LocalDateTime submittedOn;

        private String comments;

        public SubmissionDataDto() {}

        public SubmissionDataDto(String fileUrl, String fileName, String fileSize, String driveLink, LocalDateTime submittedOn, String comments) {
            this.fileUrl = fileUrl;
            this.fileName = fileName;
            this.fileSize = fileSize;
            this.driveLink = driveLink;
            this.submittedOn = submittedOn;
            this.comments = comments;
        }

        public String getFileUrl() { return fileUrl; }
        public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }

        public String getFileName() { return fileName; }
        public void setFileName(String fileName) { this.fileName = fileName; }

        public String getFileSize() { return fileSize; }
        public void setFileSize(String fileSize) { this.fileSize = fileSize; }

        public String getDriveLink() { return driveLink; }
        public void setDriveLink(String driveLink) { this.driveLink = driveLink; }

        public LocalDateTime getSubmittedOn() { return submittedOn; }
        public void setSubmittedOn(LocalDateTime submittedOn) { this.submittedOn = submittedOn; }

        public String getComments() { return comments; }
        public void setComments(String comments) { this.comments = comments; }
    }
}
