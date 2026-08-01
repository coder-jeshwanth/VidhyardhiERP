package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ParentAcademicRecordResponseDto {

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("academic_year")
    private String academicYear;

    public ParentAcademicRecordResponseDto() {}

    public ParentAcademicRecordResponseDto(Long studentId, String className, String academicYear) {
        this.studentId = studentId;
        this.className = className;
        this.academicYear = academicYear;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }
}
