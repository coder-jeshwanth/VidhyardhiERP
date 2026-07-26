package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class SubjectResponseDto {

    private Long id;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("is_active")
    private Boolean isActive;

    @JsonProperty("class_section_subject_id")
    private Long classSectionSubjectId;

    public SubjectResponseDto() {}

    public SubjectResponseDto(Long id, String subjectName, Boolean isActive) {
        this.id = id;
        this.subjectName = subjectName;
        this.isActive = isActive;
    }

    public SubjectResponseDto(Long id, String subjectName, Boolean isActive, Long classSectionSubjectId) {
        this.id = id;
        this.subjectName = subjectName;
        this.isActive = isActive;
        this.classSectionSubjectId = classSectionSubjectId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Long getClassSectionSubjectId() { return classSectionSubjectId; }
    public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }
}
