package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class TeacherSubjectMappingDto {

    @JsonProperty("school_class_id")
    private Long schoolClassId;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("section_name")
    private String sectionName;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("class_section_subject_id")
    private Long classSectionSubjectId;

    public TeacherSubjectMappingDto() {}

    public TeacherSubjectMappingDto(Long schoolClassId, String className, String sectionName, String subjectName, Long classSectionSubjectId) {
        this.schoolClassId = schoolClassId;
        this.className = className;
        this.sectionName = sectionName;
        this.subjectName = subjectName;
        this.classSectionSubjectId = classSectionSubjectId;
    }

    public Long getSchoolClassId() { return schoolClassId; }
    public void setSchoolClassId(Long schoolClassId) { this.schoolClassId = schoolClassId; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getSectionName() { return sectionName; }
    public void setSectionName(String sectionName) { this.sectionName = sectionName; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Long getClassSectionSubjectId() { return classSectionSubjectId; }
    public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }
}
