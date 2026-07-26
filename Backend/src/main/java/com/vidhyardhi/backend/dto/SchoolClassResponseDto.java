package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class SchoolClassResponseDto {

    private Long id;

    @JsonProperty("name")
    private String name;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("academic_year_from")
    private LocalDateTime academicYearFrom;

    @JsonProperty("academic_year_to")
    private LocalDateTime academicYearTo;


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

    @JsonProperty("class_teacher_id")
    private Long classTeacherId;

    @JsonProperty("class_teacher_name")
    private String classTeacherName;

    public SchoolClassResponseDto() {}

    public SchoolClassResponseDto(Long id, String name, Long academicYearId, LocalDateTime academicYearFrom, LocalDateTime academicYearTo, Boolean isSame, Boolean hasSections, Long classTeacherId, String classTeacherName, List<String> sectionNames, List<String> subjects, List<SubjectDetailDto> subjectDetails, List<SectionDetailDto> sections) {
        this.id = id;
        this.name = name;
        this.academicYearId = academicYearId;
        this.academicYearFrom = academicYearFrom;
        this.academicYearTo = academicYearTo;
        this.isSame = isSame;
        this.hasSections = hasSections;
        this.classTeacherId = classTeacherId;
        this.classTeacherName = classTeacherName;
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

    public LocalDateTime getAcademicYearFrom() { return academicYearFrom; }
    public void setAcademicYearFrom(LocalDateTime academicYearFrom) { this.academicYearFrom = academicYearFrom; }

    public LocalDateTime getAcademicYearTo() { return academicYearTo; }
    public void setAcademicYearTo(LocalDateTime academicYearTo) { this.academicYearTo = academicYearTo; }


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

    public Long getClassTeacherId() { return classTeacherId; }
    public void setClassTeacherId(Long classTeacherId) { this.classTeacherId = classTeacherId; }

    public String getClassTeacherName() { return classTeacherName; }
    public void setClassTeacherName(String classTeacherName) { this.classTeacherName = classTeacherName; }
}
