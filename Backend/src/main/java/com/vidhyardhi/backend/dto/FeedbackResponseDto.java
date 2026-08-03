package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class FeedbackResponseDto {

    private String id;

    @JsonProperty("feedbackNo")
    private String feedbackNo;

    private String category;
    private String subject;
    private String message;
    private Integer rating;

    @JsonProperty("targetRecipient")
    private String targetRecipient;

    @JsonProperty("submittedAt")
    private String submittedAt;

    private String status;

    @JsonProperty("parentName")
    private String parentName;

    @JsonProperty("studentName")
    private String studentName;

    @JsonProperty("studentClass")
    private String studentClass;

    @JsonProperty("teacherName")
    private String teacherName;

    @JsonProperty("teacherSubject")
    private String teacherSubject;

    @JsonProperty("subjectHandling")
    private String subjectHandling;

    @JsonProperty("adminAcknowledgement")
    private String adminAcknowledgement;

    @JsonProperty("acknowledgement")
    private String acknowledgement;

    public FeedbackResponseDto() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getFeedbackNo() { return feedbackNo; }
    public void setFeedbackNo(String feedbackNo) { this.feedbackNo = feedbackNo; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }

    public String getTargetRecipient() { return targetRecipient; }
    public void setTargetRecipient(String targetRecipient) { this.targetRecipient = targetRecipient; }

    public String getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(String submittedAt) { this.submittedAt = submittedAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getParentName() { return parentName; }
    public void setParentName(String parentName) { this.parentName = parentName; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentClass() { return studentClass; }
    public void setStudentClass(String studentClass) { this.studentClass = studentClass; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

    public String getTeacherSubject() { return teacherSubject; }
    public void setTeacherSubject(String teacherSubject) { 
        this.teacherSubject = teacherSubject;
        this.subjectHandling = teacherSubject;
    }

    public String getSubjectHandling() { return subjectHandling; }
    public void setSubjectHandling(String subjectHandling) { 
        this.subjectHandling = subjectHandling;
        this.teacherSubject = subjectHandling;
    }

    public String getAdminAcknowledgement() { return adminAcknowledgement; }
    public void setAdminAcknowledgement(String adminAcknowledgement) { 
        this.adminAcknowledgement = adminAcknowledgement;
        this.acknowledgement = adminAcknowledgement;
    }

    public String getAcknowledgement() { return acknowledgement; }
    public void setAcknowledgement(String acknowledgement) { 
        this.acknowledgement = acknowledgement;
        this.adminAcknowledgement = acknowledgement;
    }
}
