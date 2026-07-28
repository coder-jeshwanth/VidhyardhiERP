package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class StudentReportCardDto {
    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("student_name")
    private String studentName;

    @JsonProperty("roll_no")
    private String rollNo;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("academic_year")
    private String academicYear;

    @JsonProperty("assessments")
    private List<StudentReportAssessmentDto> assessments;

    public StudentReportCardDto() {}

    public StudentReportCardDto(Long studentId, String studentName, String rollNo, String className, String academicYear, List<StudentReportAssessmentDto> assessments) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.rollNo = rollNo;
        this.className = className;
        this.academicYear = academicYear;
        this.assessments = assessments;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public List<StudentReportAssessmentDto> getAssessments() { return assessments; }
    public void setAssessments(List<StudentReportAssessmentDto> assessments) { this.assessments = assessments; }
}
