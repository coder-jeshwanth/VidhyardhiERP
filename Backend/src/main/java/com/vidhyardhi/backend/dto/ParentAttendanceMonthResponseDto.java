package com.vidhyardhi.backend.dto;

import java.util.List;

public class ParentAttendanceMonthResponseDto {
    private String monthName;
    private double overallPercentage;
    private int totalLectures;
    private int presentCount;
    private int absentCount;
    private List<MonthSubjectDto> subjects;

    public ParentAttendanceMonthResponseDto() {}

    public ParentAttendanceMonthResponseDto(String monthName, double overallPercentage, int totalLectures, int presentCount, int absentCount, List<MonthSubjectDto> subjects) {
        this.monthName = monthName;
        this.overallPercentage = overallPercentage;
        this.totalLectures = totalLectures;
        this.presentCount = presentCount;
        this.absentCount = absentCount;
        this.subjects = subjects;
    }

    public String getMonthName() { return monthName; }
    public void setMonthName(String monthName) { this.monthName = monthName; }

    public double getOverallPercentage() { return overallPercentage; }
    public void setOverallPercentage(double overallPercentage) { this.overallPercentage = overallPercentage; }

    public int getTotalLectures() { return totalLectures; }
    public void setTotalLectures(int totalLectures) { this.totalLectures = totalLectures; }

    public int getPresentCount() { return presentCount; }
    public void setPresentCount(int presentCount) { this.presentCount = presentCount; }

    public int getAbsentCount() { return absentCount; }
    public void setAbsentCount(int absentCount) { this.absentCount = absentCount; }

    public List<MonthSubjectDto> getSubjects() { return subjects; }
    public void setSubjects(List<MonthSubjectDto> subjects) { this.subjects = subjects; }

    public static class MonthSubjectDto {
        private String subjectName;
        private double percentage;
        private int totalLectures;
        private int presentCount;
        private int absentCount;

        public MonthSubjectDto() {}

        public MonthSubjectDto(String subjectName, double percentage, int totalLectures, int presentCount, int absentCount) {
            this.subjectName = subjectName;
            this.percentage = percentage;
            this.totalLectures = totalLectures;
            this.presentCount = presentCount;
            this.absentCount = absentCount;
        }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public double getPercentage() { return percentage; }
        public void setPercentage(double percentage) { this.percentage = percentage; }

        public int getTotalLectures() { return totalLectures; }
        public void setTotalLectures(int totalLectures) { this.totalLectures = totalLectures; }

        public int getPresentCount() { return presentCount; }
        public void setPresentCount(int presentCount) { this.presentCount = presentCount; }

        public int getAbsentCount() { return absentCount; }
        public void setAbsentCount(int absentCount) { this.absentCount = absentCount; }
    }
}
