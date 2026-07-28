package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class StudentReportAssessmentDto {
    @JsonProperty("assessment_id")
    private Long assessmentId;

    @JsonProperty("assessment_name")
    private String assessmentName;

    @JsonProperty("total_obtained_marks")
    private Double totalObtainedMarks;

    @JsonProperty("total_max_marks")
    private Integer totalMaxMarks;

    @JsonProperty("subjects")
    private List<StudentReportSubjectDto> subjects;

    public StudentReportAssessmentDto() {}

    public StudentReportAssessmentDto(Long assessmentId, String assessmentName, Double totalObtainedMarks, Integer totalMaxMarks, List<StudentReportSubjectDto> subjects) {
        this.assessmentId = assessmentId;
        this.assessmentName = assessmentName;
        this.totalObtainedMarks = totalObtainedMarks;
        this.totalMaxMarks = totalMaxMarks;
        this.subjects = subjects;
    }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public String getAssessmentName() { return assessmentName; }
    public void setAssessmentName(String assessmentName) { this.assessmentName = assessmentName; }

    public Double getTotalObtainedMarks() { return totalObtainedMarks; }
    public void setTotalObtainedMarks(Double totalObtainedMarks) { this.totalObtainedMarks = totalObtainedMarks; }

    public Integer getTotalMaxMarks() { return totalMaxMarks; }
    public void setTotalMaxMarks(Integer totalMaxMarks) { this.totalMaxMarks = totalMaxMarks; }

    public List<StudentReportSubjectDto> getSubjects() { return subjects; }
    public void setSubjects(List<StudentReportSubjectDto> subjects) { this.subjects = subjects; }
}
