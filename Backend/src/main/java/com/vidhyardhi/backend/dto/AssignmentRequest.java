package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;

public class AssignmentRequest {

    private String title;

    @JsonProperty("academic_year_id")
    @JsonAlias({"academicYearId", "academic_year_id"})
    private Long academicYearId;

    @JsonProperty("teacher_id")
    @JsonAlias({"teacherId", "teacher_id"})
    private Long teacherId;

    @JsonProperty("teacher_subject_mapping_id")
    @JsonAlias({"teacherSubjectMappingId", "teacher_subject_mapping_id"})
    private Long teacherSubjectMappingId;

    @JsonProperty("class_sections_subjects_id")
    @JsonAlias({"classSectionsSubjectsId", "class_sections_subjects_id"})
    private Long classSectionsSubjectsId;

    @JsonProperty("due_date")
    @JsonAlias({"dueDate", "due_date"})
    private LocalDate dueDate;

    public AssignmentRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public Long getTeacherSubjectMappingId() { return teacherSubjectMappingId; }
    public void setTeacherSubjectMappingId(Long teacherSubjectMappingId) { this.teacherSubjectMappingId = teacherSubjectMappingId; }

    public Long getClassSectionsSubjectsId() { return classSectionsSubjectsId; }
    public void setClassSectionsSubjectsId(Long classSectionsSubjectsId) { this.classSectionsSubjectsId = classSectionsSubjectsId; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
}
