package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class SchoolClassResponseDto {

    private Long id;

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

    @JsonProperty("subject_details")
    private List<SubjectDetailDto> subjectDetails;

    @JsonProperty("teacher_id")
    private Long teacherId;

    @JsonProperty("teacher_name")
    private String teacherName;

    public SchoolClassResponseDto() {}

    public SchoolClassResponseDto(Long id, String name, Long academicYearId, Boolean isActive, Boolean isSame, List<String> sectionNames, List<String> subjects, List<SectionDetailDto> sections) {
        this.id = id;
        this.name = name;
        this.academicYearId = academicYearId;
        this.isActive = isActive;
        this.isSame = isSame;
        this.hasSections = true;
        this.sectionNames = sectionNames;
        this.subjects = subjects;
        this.sections = sections;
    }

    public SchoolClassResponseDto(Long id, String name, Long academicYearId, Boolean isActive, Boolean isSame, Boolean hasSections, List<String> sectionNames, List<String> subjects, List<SectionDetailDto> sections) {
        this.id = id;
        this.name = name;
        this.academicYearId = academicYearId;
        this.isActive = isActive;
        this.isSame = isSame;
        this.hasSections = hasSections;
        this.sectionNames = sectionNames;
        this.subjects = subjects;
        this.sections = sections;
    }

    public SchoolClassResponseDto(Long id, String name, Long academicYearId, Boolean isActive, Boolean isSame, Boolean hasSections, List<String> sectionNames, List<String> subjects, List<SubjectDetailDto> subjectDetails, List<SectionDetailDto> sections) {
        this.id = id;
        this.name = name;
        this.academicYearId = academicYearId;
        this.isActive = isActive;
        this.isSame = isSame;
        this.hasSections = hasSections;
        this.sectionNames = sectionNames;
        this.subjects = subjects;
        this.subjectDetails = subjectDetails;
        this.sections = sections;
    }

    public SchoolClassResponseDto(Long id, String name, Long academicYearId, Boolean isActive, Boolean isSame, Boolean hasSections, Long teacherId, String teacherName, List<String> sectionNames, List<String> subjects, List<SubjectDetailDto> subjectDetails, List<SectionDetailDto> sections) {
        this.id = id;
        this.name = name;
        this.academicYearId = academicYearId;
        this.isActive = isActive;
        this.isSame = isSame;
        this.hasSections = hasSections;
        this.teacherId = teacherId;
        this.teacherName = teacherName;
        this.sectionNames = sectionNames;
        this.subjects = subjects;
        this.subjectDetails = subjectDetails;
        this.sections = sections;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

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

    public List<SubjectDetailDto> getSubjectDetails() { return subjectDetails; }
    public void setSubjectDetails(List<SubjectDetailDto> subjectDetails) { this.subjectDetails = subjectDetails; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
}
