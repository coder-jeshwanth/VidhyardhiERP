package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TeacherConsoleAssessmentTimetableResponseDto {
    @JsonProperty("assessment_title")
    private String assessmentTitle;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("academic_year_name")
    private String academicYearName;

    @JsonProperty("assessment_type")
    private String assessmentType;

    private String status;

    private List<AssessmentTimetableSlotDto> schedule;

    public TeacherConsoleAssessmentTimetableResponseDto() {}

    public TeacherConsoleAssessmentTimetableResponseDto(String assessmentTitle, String className, String academicYearName, String assessmentType, String status, List<AssessmentTimetableSlotDto> schedule) {
        this.assessmentTitle = assessmentTitle;
        this.className = className;
        this.academicYearName = academicYearName;
        this.assessmentType = assessmentType;
        this.status = status;
        this.schedule = schedule;
    }

    public String getAssessmentTitle() { return assessmentTitle; }
    public void setAssessmentTitle(String assessmentTitle) { this.assessmentTitle = assessmentTitle; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getAcademicYearName() { return academicYearName; }
    public void setAcademicYearName(String academicYearName) { this.academicYearName = academicYearName; }

    public String getAssessmentType() { return assessmentType; }
    public void setAssessmentType(String assessmentType) { this.assessmentType = assessmentType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public List<AssessmentTimetableSlotDto> getSchedule() { return schedule; }
    public void setSchedule(List<AssessmentTimetableSlotDto> schedule) { this.schedule = schedule; }
}
