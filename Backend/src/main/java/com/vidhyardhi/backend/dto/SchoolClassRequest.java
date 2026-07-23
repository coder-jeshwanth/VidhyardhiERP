package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class SchoolClassRequest {

    @JsonProperty("name")
    private String name;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("is_active")
    private Boolean isActive;

    @JsonProperty("section_names")
    private List<String> sectionNames;

    @JsonProperty("subjects")
    private List<String> subjects;

    @JsonProperty("is_same")
    private Boolean isSame;

    @JsonProperty("sections")
    private List<SectionDetailDto> sections;

    @JsonProperty("has_sections")
    private Boolean hasSections;

    public SchoolClassRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public List<String> getSectionNames() { return sectionNames; }
    public void setSectionNames(List<String> sectionNames) { this.sectionNames = sectionNames; }

    public List<String> getSubjects() { return subjects; }
    public void setSubjects(List<String> subjects) { this.subjects = subjects; }

    public Boolean getIsSame() { return isSame; }
    public void setIsSame(Boolean isSame) { this.isSame = isSame; }

    public List<SectionDetailDto> getSections() { return sections; }
    public void setSections(List<SectionDetailDto> sections) { this.sections = sections; }

    public Boolean getHasSections() { return hasSections; }
    public void setHasSections(Boolean hasSections) { this.hasSections = hasSections; }
}
