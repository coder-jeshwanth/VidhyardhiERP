package com.vidhyardhi.backend.dto;

import java.util.List;

public class ParentAttendanceSubjectWiseResponseDto {
    private String className;
    private String academicYear;
    private List<SubjectYearlyAttendanceDto> subjects;

    public ParentAttendanceSubjectWiseResponseDto() {}

    public ParentAttendanceSubjectWiseResponseDto(String className, String academicYear, List<SubjectYearlyAttendanceDto> subjects) {
        this.className = className;
        this.academicYear = academicYear;
        this.subjects = subjects;
    }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public List<SubjectYearlyAttendanceDto> getSubjects() { return subjects; }
    public void setSubjects(List<SubjectYearlyAttendanceDto> subjects) { this.subjects = subjects; }

    public static class SubjectYearlyAttendanceDto {
        private String subjectName;
        private double overallPercentage;
        private int totalLectures;
        private int presentCount;
        private int absentCount;

        public SubjectYearlyAttendanceDto() {}

        public SubjectYearlyAttendanceDto(String subjectName, double overallPercentage, int totalLectures, int presentCount, int absentCount) {
            this.subjectName = subjectName;
            this.overallPercentage = overallPercentage;
            this.totalLectures = totalLectures;
            this.presentCount = presentCount;
            this.absentCount = absentCount;
        }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public double getOverallPercentage() { return overallPercentage; }
        public void setOverallPercentage(double overallPercentage) { this.overallPercentage = overallPercentage; }

        public int getTotalLectures() { return totalLectures; }
        public void setTotalLectures(int totalLectures) { this.totalLectures = totalLectures; }

        public int getPresentCount() { return presentCount; }
        public void setPresentCount(int presentCount) { this.presentCount = presentCount; }

        public int getAbsentCount() { return absentCount; }
        public void setAbsentCount(int absentCount) { this.absentCount = absentCount; }
    }
}
