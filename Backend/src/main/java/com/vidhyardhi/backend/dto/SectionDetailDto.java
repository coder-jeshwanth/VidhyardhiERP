package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class SectionDetailDto {

    @JsonProperty("section_name")
    private String sectionName;

    @JsonProperty("subjects")
    private List<String> subjects;

    public SectionDetailDto() {}

    public SectionDetailDto(String sectionName, List<String> subjects) {
        this.sectionName = sectionName;
        this.subjects = subjects;
    }

    public String getSectionName() { return sectionName; }
    public void setSectionName(String sectionName) { this.sectionName = sectionName; }

    public List<String> getSubjects() { return subjects; }
    public void setSubjects(List<String> subjects) { this.subjects = subjects; }
}
