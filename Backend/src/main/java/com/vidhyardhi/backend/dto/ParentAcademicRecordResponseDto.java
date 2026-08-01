package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ParentAcademicRecordResponseDto {

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("academic_year")
    private String academicYear;

    public ParentAcademicRecordResponseDto() {}

    public ParentAcademicRecordResponseDto(Long studentId, Long classId, String className, Long academicYearId, String academicYear) {
        this.studentId = studentId;
        this.classId = classId;
        this.className = className;
        this.academicYearId = academicYearId;
        this.academicYear = academicYear;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }
}
