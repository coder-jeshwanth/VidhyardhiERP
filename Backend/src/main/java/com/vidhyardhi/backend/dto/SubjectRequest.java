package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class SubjectRequest {

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("is_active")
    private Boolean isActive;

    public SubjectRequest() {}

    public SubjectRequest(String subjectName, Boolean isActive) {
        this.subjectName = subjectName;
        this.isActive = isActive;
    }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
