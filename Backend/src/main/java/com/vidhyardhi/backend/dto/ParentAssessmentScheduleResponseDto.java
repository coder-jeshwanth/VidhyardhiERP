package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class ParentAssessmentScheduleResponseDto {

    @JsonProperty("assessment_id")
    private Long assessmentId;

    @JsonProperty("assessment_name")
    private String assessmentName;

    @JsonProperty("status")
    private String status;

    @JsonProperty("start_date")
    private String startDate;

    @JsonProperty("end_date")
    private String endDate;

    @JsonProperty("max_marks")
    private Integer maxMarks;

    @JsonProperty("subjects")
    private List<SubjectExamDto> subjects;

    @JsonProperty("grades")
    private List<GradeDto> grades;

    public ParentAssessmentScheduleResponseDto() {}

    public ParentAssessmentScheduleResponseDto(Long assessmentId, String assessmentName, String status, String startDate, String endDate, Integer maxMarks, List<SubjectExamDto> subjects, List<GradeDto> grades) {
        this.assessmentId = assessmentId;
        this.assessmentName = assessmentName;
        this.status = status;
        this.startDate = startDate;
        this.endDate = endDate;
        this.maxMarks = maxMarks;
        this.subjects = subjects;
        this.grades = grades;
    }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public String getAssessmentName() { return assessmentName; }
    public void setAssessmentName(String assessmentName) { this.assessmentName = assessmentName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

    public List<SubjectExamDto> getSubjects() { return subjects; }
    public void setSubjects(List<SubjectExamDto> subjects) { this.subjects = subjects; }

    public List<GradeDto> getGrades() { return grades; }
    public void setGrades(List<GradeDto> grades) { this.grades = grades; }

    public static class SubjectExamDto {
        @JsonProperty("subject_name")
        private String subjectName;

        @JsonProperty("exam_date")
        private String examDate;

        @JsonProperty("day")
        private String day;

        @JsonProperty("duration")
        private String duration;

        @JsonProperty("time_slot")
        private String timeSlot;

        @JsonProperty("teacher_name")
        private String teacherName;

        @JsonProperty("max_marks")
        private Integer maxMarks;

        @JsonProperty("room_no")
        private String roomNo = "Room 101";

        public SubjectExamDto() {}

        public SubjectExamDto(String subjectName, String examDate, String day, String duration, String timeSlot, String teacherName, Integer maxMarks) {
            this.subjectName = subjectName;
            this.examDate = examDate;
            this.day = day;
            this.duration = duration;
            this.timeSlot = timeSlot;
            this.teacherName = teacherName;
            this.maxMarks = maxMarks;
        }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public String getExamDate() { return examDate; }
        public void setExamDate(String examDate) { this.examDate = examDate; }

        public String getDay() { return day; }
        public void setDay(String day) { this.day = day; }

        public String getDuration() { return duration; }
        public void setDuration(String duration) { this.duration = duration; }

        public String getTimeSlot() { return timeSlot; }
        public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

        public Integer getMaxMarks() { return maxMarks; }
        public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

        public String getRoomNo() { return roomNo; }
        public void setRoomNo(String roomNo) { this.roomNo = roomNo; }
    }

    public static class GradeDto {
        @JsonProperty("grade_name")
        private String gradeName;

        @JsonProperty("grade_range")
        private String gradeRange;

        public GradeDto() {}

        public GradeDto(String gradeName, String gradeRange) {
            this.gradeName = gradeName;
            this.gradeRange = gradeRange;
        }

        public String getGradeName() { return gradeName; }
        public void setGradeName(String gradeName) { this.gradeName = gradeName; }

        public String getGradeRange() { return gradeRange; }
        public void setGradeRange(String gradeRange) { this.gradeRange = gradeRange; }
    }
}
