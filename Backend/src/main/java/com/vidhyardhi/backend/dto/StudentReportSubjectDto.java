package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class StudentReportSubjectDto {
    @JsonProperty("subject_id")
    private Long subjectId;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("obtained_marks")
    private Double obtainedMarks;

    @JsonProperty("max_marks")
    private Integer maxMarks;

    @JsonProperty("grade")
    private String grade;

    public StudentReportSubjectDto() {}

    public StudentReportSubjectDto(Long subjectId, String subjectName, Double obtainedMarks, Integer maxMarks, String grade) {
        this.subjectId = subjectId;
        this.subjectName = subjectName;
        this.obtainedMarks = obtainedMarks;
        this.maxMarks = maxMarks;
        this.grade = grade;
    }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Double getObtainedMarks() { return obtainedMarks; }
    public void setObtainedMarks(Double obtainedMarks) { this.obtainedMarks = obtainedMarks; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
}
