package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class SubjectResponseDto {

    private Long id;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("is_active")
    private Boolean isActive;

    public SubjectResponseDto() {}

    public SubjectResponseDto(Long id, String subjectName, Boolean isActive) {
        this.id = id;
        this.subjectName = subjectName;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
