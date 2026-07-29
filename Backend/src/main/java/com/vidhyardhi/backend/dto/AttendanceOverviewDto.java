package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class AttendanceOverviewDto {

    @JsonProperty("total_students")
    private int totalStudents;

    @JsonProperty("present_today")
    private int presentToday;

    @JsonProperty("absent_today")
    private int absentToday;

    @JsonProperty("attendance_percentage")
    private double attendancePercentage;

    @JsonProperty("classes")
    private List<ClassOverview> classes;

    public AttendanceOverviewDto() {}

    public AttendanceOverviewDto(int totalStudents, int presentToday, int absentToday, double attendancePercentage, List<ClassOverview> classes) {
        this.totalStudents = totalStudents;
        this.presentToday = presentToday;
        this.absentToday = absentToday;
        this.attendancePercentage = attendancePercentage;
        this.classes = classes;
    }

    public static class ClassOverview {
        @JsonProperty("class_id")
        private Long classId;

        @JsonProperty("class_name")
        private String className;

        @JsonProperty("total_students")
        private int totalStudents;

        @JsonProperty("present_count")
        private int presentCount;

        @JsonProperty("absent_count")
        private int absentCount;

        @JsonProperty("attendance_percentage")
        private double attendancePercentage;

        @JsonProperty("is_recorded")
        private Boolean isRecorded = false;

        public ClassOverview() {}

        public ClassOverview(Long classId, String className, int totalStudents, int presentCount, int absentCount, double attendancePercentage) {
            this.classId = classId;
            this.className = className;
            this.totalStudents = totalStudents;
            this.presentCount = presentCount;
            this.absentCount = absentCount;
            this.attendancePercentage = attendancePercentage;
        }

        public Boolean getIsRecorded() { return isRecorded; }
        public void setIsRecorded(Boolean isRecorded) { this.isRecorded = isRecorded; }

        public Long getClassId() { return classId; }
        public void setClassId(Long classId) { this.classId = classId; }

        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }

        public int getTotalStudents() { return totalStudents; }
        public void setTotalStudents(int totalStudents) { this.totalStudents = totalStudents; }

        public int getPresentCount() { return presentCount; }
        public void setPresentCount(int presentCount) { this.presentCount = presentCount; }

        public int getAbsentCount() { return absentCount; }
        public void setAbsentCount(int absentCount) { this.absentCount = absentCount; }

        public double getAttendancePercentage() { return attendancePercentage; }
        public void setAttendancePercentage(double attendancePercentage) { this.attendancePercentage = attendancePercentage; }
    }

    public int getTotalStudents() { return totalStudents; }
    public void setTotalStudents(int totalStudents) { this.totalStudents = totalStudents; }

    public int getPresentToday() { return presentToday; }
    public void setPresentToday(int presentToday) { this.presentToday = presentToday; }

    public int getAbsentToday() { return absentToday; }
    public void setAbsentToday(int absentToday) { this.absentToday = absentToday; }

    public double getAttendancePercentage() { return attendancePercentage; }
    public void setAttendancePercentage(double attendancePercentage) { this.attendancePercentage = attendancePercentage; }

    public List<ClassOverview> getClasses() { return classes; }
    public void setClasses(List<ClassOverview> classes) { this.classes = classes; }
}
