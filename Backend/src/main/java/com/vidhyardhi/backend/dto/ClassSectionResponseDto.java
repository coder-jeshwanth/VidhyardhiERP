package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ClassSectionResponseDto {

    private Long id;

    @JsonProperty("section")
    private String section;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("is_active")
    private Boolean isActive;

    public ClassSectionResponseDto() {}

    public ClassSectionResponseDto(Long id, String section, Long academicYearId, Long classId, Boolean isActive) {
        this.id = id;
        this.section = section;
        this.academicYearId = academicYearId;
        this.classId = classId;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
