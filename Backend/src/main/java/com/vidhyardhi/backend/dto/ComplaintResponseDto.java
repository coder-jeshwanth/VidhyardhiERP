package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ComplaintResponseDto {

    private String id;

    @JsonProperty("ticketNo")
    private String ticketNo;

    private String category;
    private String subject;
    private String description;
    private String status;

    @JsonProperty("createdAt")
    private String createdAt;

    @JsonProperty("updatedAt")
    private String updatedAt;

    @JsonProperty("parentName")
    private String parentName;

    @JsonProperty("studentName")
    private String studentName;

    @JsonProperty("studentClass")
    private String studentClass;

    @JsonProperty("attachmentName")
    private String attachmentName;

    @JsonProperty("assignedTo")
    private String assignedTo;

    @JsonProperty("adminResponse")
    private String adminResponse;

    @JsonProperty("response")
    private String response;

    public ComplaintResponseDto() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTicketNo() { return ticketNo; }
    public void setTicketNo(String ticketNo) { this.ticketNo = ticketNo; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }

    public String getParentName() { return parentName; }
    public void setParentName(String parentName) { this.parentName = parentName; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentClass() { return studentClass; }
    public void setStudentClass(String studentClass) { this.studentClass = studentClass; }

    public String getAttachmentName() { return attachmentName; }
    public void setAttachmentName(String attachmentName) { this.attachmentName = attachmentName; }

    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }

    public String getAdminResponse() { return adminResponse; }
    public void setAdminResponse(String adminResponse) { 
        this.adminResponse = adminResponse; 
        this.response = adminResponse;
    }

    public String getResponse() { return response; }
    public void setResponse(String response) { 
        this.response = response; 
        this.adminResponse = response;
    }
}
