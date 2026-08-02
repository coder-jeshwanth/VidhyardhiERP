package com.vidhyardhi.backend.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class ParentAttendanceWeekResponseDto {
    private LocalDate startDate;
    private LocalDate endDate;
    private Map<String, List<WeekPeriodRecord>> days;

    public ParentAttendanceWeekResponseDto() {}

    public ParentAttendanceWeekResponseDto(LocalDate startDate, LocalDate endDate, Map<String, List<WeekPeriodRecord>> days) {
        this.startDate = startDate;
        this.endDate = endDate;
        this.days = days;
    }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public Map<String, List<WeekPeriodRecord>> getDays() { return days; }
    public void setDays(Map<String, List<WeekPeriodRecord>> days) { this.days = days; }

    public static class WeekPeriodRecord {
        private String periodName;
        private String timing;
        private String subjectName;
        private String teacherName;
        private String status;

        public WeekPeriodRecord() {}

        public WeekPeriodRecord(String periodName, String timing, String subjectName, String teacherName, String status) {
            this.periodName = periodName;
            this.timing = timing;
            this.subjectName = subjectName;
            this.teacherName = teacherName;
            this.status = status;
        }

        public String getPeriodName() { return periodName; }
        public void setPeriodName(String periodName) { this.periodName = periodName; }

        public String getTiming() { return timing; }
        public void setTiming(String timing) { this.timing = timing; }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
