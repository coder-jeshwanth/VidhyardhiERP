package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TeacherConsoleAssessmentListResponseDto {
    @JsonProperty("total_scheduled")
    private int totalScheduled;

    @JsonProperty("upcoming_exams")
    private int upcomingExams;

    @JsonProperty("completed_assessments")
    private int completedAssessments;

    @JsonProperty("assessments")
    private List<AssessmentRowDto> assessments;

    public TeacherConsoleAssessmentListResponseDto() {}

    public TeacherConsoleAssessmentListResponseDto(int totalScheduled, int upcomingExams, int completedAssessments, List<AssessmentRowDto> assessments) {
        this.totalScheduled = totalScheduled;
        this.upcomingExams = upcomingExams;
        this.completedAssessments = completedAssessments;
        this.assessments = assessments;
    }

    public int getTotalScheduled() { return totalScheduled; }
    public void setTotalScheduled(int totalScheduled) { this.totalScheduled = totalScheduled; }

    public int getUpcomingExams() { return upcomingExams; }
    public void setUpcomingExams(int upcomingExams) { this.upcomingExams = upcomingExams; }

    public int getCompletedAssessments() { return completedAssessments; }
    public void setCompletedAssessments(int completedAssessments) { this.completedAssessments = completedAssessments; }

    public List<AssessmentRowDto> getAssessments() { return assessments; }
    public void setAssessments(List<AssessmentRowDto> assessments) { this.assessments = assessments; }
}
