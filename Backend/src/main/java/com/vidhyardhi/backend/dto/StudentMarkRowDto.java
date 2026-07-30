package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class StudentMarkRowDto {
    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("roll_no")
    private String rollNo;

    @JsonProperty("student_name")
    private String studentName;

    @JsonProperty("obtained_marks")
    private Double obtainedMarks;

    private String grade;

    public StudentMarkRowDto() {}

    public StudentMarkRowDto(Long studentId, String rollNo, String studentName, Double obtainedMarks, String grade) {
        this.studentId = studentId;
        this.rollNo = rollNo;
        this.studentName = studentName;
        this.obtainedMarks = obtainedMarks;
        this.grade = grade;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public Double getObtainedMarks() { return obtainedMarks; }
    public void setObtainedMarks(Double obtainedMarks) { this.obtainedMarks = obtainedMarks; }

    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
}
