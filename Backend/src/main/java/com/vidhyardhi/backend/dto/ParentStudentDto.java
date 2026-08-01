package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ParentStudentDto {

    @JsonProperty("student_id")
    private Long studentId;

    private String name;

    @JsonProperty("student_name")
    private String studentName;

    @JsonProperty("class_name")
    private String className;

    public ParentStudentDto() {}

    public ParentStudentDto(Long studentId, String name, String className) {
        this.studentId = studentId;
        this.name = name;
        this.studentName = name;
        this.className = className;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }
}
