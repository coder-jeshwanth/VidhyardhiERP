package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AssessmentRowDto {
    private Long id;

    @JsonProperty("assessment_title")
    private String assessmentTitle;

    @JsonProperty("academic_year_name")
    private String academicYearName;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("schedule_date")
    private String scheduleDate;

    @JsonProperty("max_marks")
    private Integer maxMarks;

    private String status;

    @JsonProperty("timetableSlots")
    private java.util.List<TimetableSlotDto> timetableSlots;

    public AssessmentRowDto() {}

    public AssessmentRowDto(Long id, String assessmentTitle, String academicYearName, String className, String subjectName, String scheduleDate, Integer maxMarks, String status) {
        this.id = id;
        this.assessmentTitle = assessmentTitle;
        this.academicYearName = academicYearName;
        this.className = className;
        this.subjectName = subjectName;
        this.scheduleDate = scheduleDate;
        this.maxMarks = maxMarks;
        this.status = status;
    }

    public AssessmentRowDto(Long id, String assessmentTitle, String academicYearName, String className, String subjectName, String scheduleDate, Integer maxMarks, String status, java.util.List<TimetableSlotDto> timetableSlots) {
        this.id = id;
        this.assessmentTitle = assessmentTitle;
        this.academicYearName = academicYearName;
        this.className = className;
        this.subjectName = subjectName;
        this.scheduleDate = scheduleDate;
        this.maxMarks = maxMarks;
        this.status = status;
        this.timetableSlots = timetableSlots;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getAssessmentTitle() { return assessmentTitle; }
    public void setAssessmentTitle(String assessmentTitle) { this.assessmentTitle = assessmentTitle; }

    public String getAcademicYearName() { return academicYearName; }
    public void setAcademicYearName(String academicYearName) { this.academicYearName = academicYearName; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public String getScheduleDate() { return scheduleDate; }
    public void setScheduleDate(String scheduleDate) { this.scheduleDate = scheduleDate; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public java.util.List<TimetableSlotDto> getTimetableSlots() { return timetableSlots; }
    public void setTimetableSlots(java.util.List<TimetableSlotDto> timetableSlots) { this.timetableSlots = timetableSlots; }
}
