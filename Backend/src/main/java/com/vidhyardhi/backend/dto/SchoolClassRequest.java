package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class SchoolClassRequest {

    @JsonProperty("name")
    private String name;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("section_names")
    private List<String> sectionNames;

    @JsonProperty("subjects")
    private List<Object> subjects;

    @JsonProperty("subject_ids")
    private List<Long> subjectIds;

    @JsonProperty("is_same")
    private Boolean isSame;

    @JsonProperty("sections")
    private List<SectionDetailDto> sections;

    @JsonProperty("has_sections")
    private Boolean hasSections;

    @JsonProperty("subject_details")
    private List<SubjectDetailDto> subjectDetails;

    @JsonProperty("teacher_id")
    private Long teacherId;

    public SchoolClassRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public List<String> getSectionNames() { return sectionNames; }
    public void setSectionNames(List<String> sectionNames) { this.sectionNames = sectionNames; }

    public List<Object> getSubjects() { return subjects; }
    public void setSubjects(List<Object> subjects) { this.subjects = subjects; }

    public List<Long> getSubjectIds() { return subjectIds; }
    public void setSubjectIds(List<Long> subjectIds) { this.subjectIds = subjectIds; }

    public Boolean getIsSame() { return isSame; }
    public void setIsSame(Boolean isSame) { this.isSame = isSame; }

    public List<SectionDetailDto> getSections() { return sections; }
    public void setSections(List<SectionDetailDto> sections) { this.sections = sections; }

    public Boolean getHasSections() { return hasSections; }
    public void setHasSections(Boolean hasSections) { this.hasSections = hasSections; }

    public List<SubjectDetailDto> getSubjectDetails() { return subjectDetails; }
    public void setSubjectDetails(List<SubjectDetailDto> subjectDetails) { this.subjectDetails = subjectDetails; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    @JsonProperty("class_teacher_id")
    public void setClassTeacherId(Long classTeacherId) {
        if (classTeacherId != null) {
            this.teacherId = classTeacherId;
        }
    }
}
