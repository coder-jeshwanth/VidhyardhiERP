package com.vidhyardhi.backend.dto;

import java.util.List;

public class ParentDashboardResponseDto {

    private Long studentId;
    private String studentName;
    private String currentDate;
    private String className;
    private String rollNo;
    private KpiMetrics kpi;
    private List<TimelineSlotDto> timelineSchedule;
    private List<UpcomingExamDto> upcomingExams;
    private List<AssignmentAnalyticDto> assignmentAnalytics;
    private List<TeacherRosterDto> teacherRoster;

    public ParentDashboardResponseDto() {}

    public ParentDashboardResponseDto(Long studentId, String studentName, String currentDate, String className, String rollNo,
                                      KpiMetrics kpi, List<TimelineSlotDto> timelineSchedule, List<UpcomingExamDto> upcomingExams, 
                                      List<AssignmentAnalyticDto> assignmentAnalytics, List<TeacherRosterDto> teacherRoster) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.currentDate = currentDate;
        this.className = className;
        this.rollNo = rollNo;
        this.kpi = kpi;
        this.timelineSchedule = timelineSchedule;
        this.upcomingExams = upcomingExams;
        this.assignmentAnalytics = assignmentAnalytics;
        this.teacherRoster = teacherRoster;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getCurrentDate() { return currentDate; }
    public void setCurrentDate(String currentDate) { this.currentDate = currentDate; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public KpiMetrics getKpi() { return kpi; }
    public void setKpi(KpiMetrics kpi) { this.kpi = kpi; }

    public List<TimelineSlotDto> getTimelineSchedule() { return timelineSchedule; }
    public void setTimelineSchedule(List<TimelineSlotDto> timelineSchedule) { this.timelineSchedule = timelineSchedule; }

    public List<UpcomingExamDto> getUpcomingExams() { return upcomingExams; }
    public void setUpcomingExams(List<UpcomingExamDto> upcomingExams) { this.upcomingExams = upcomingExams; }

    public List<AssignmentAnalyticDto> getAssignmentAnalytics() { return assignmentAnalytics; }
    public void setAssignmentAnalytics(List<AssignmentAnalyticDto> assignmentAnalytics) { this.assignmentAnalytics = assignmentAnalytics; }

    public List<TeacherRosterDto> getTeacherRoster() { return teacherRoster; }
    public void setTeacherRoster(List<TeacherRosterDto> teacherRoster) { this.teacherRoster = teacherRoster; }

    public static class KpiMetrics {
        private String overallAttendance;
        private String overallAttendanceSubLabel;
        private double overallAttendancePercentage;

        private String assessmentPerformance;
        private String assessmentPerformanceSubLabel;
        private double assessmentPerformancePercentage;

        private String assignmentsProgress;
        private String assignmentsProgressSubLabel;
        private double assignmentsProgressPercentage;

        public KpiMetrics() {}

        public KpiMetrics(String overallAttendance, String overallAttendanceSubLabel, double overallAttendancePercentage,
                          String assessmentPerformance, String assessmentPerformanceSubLabel, double assessmentPerformancePercentage,
                          String assignmentsProgress, String assignmentsProgressSubLabel, double assignmentsProgressPercentage) {
            this.overallAttendance = overallAttendance;
            this.overallAttendanceSubLabel = overallAttendanceSubLabel;
            this.overallAttendancePercentage = overallAttendancePercentage;
            this.assessmentPerformance = assessmentPerformance;
            this.assessmentPerformanceSubLabel = assessmentPerformanceSubLabel;
            this.assessmentPerformancePercentage = assessmentPerformancePercentage;
            this.assignmentsProgress = assignmentsProgress;
            this.assignmentsProgressSubLabel = assignmentsProgressSubLabel;
            this.assignmentsProgressPercentage = assignmentsProgressPercentage;
        }

        public String getOverallAttendance() { return overallAttendance; }
        public void setOverallAttendance(String overallAttendance) { this.overallAttendance = overallAttendance; }
        public String getOverallAttendanceSubLabel() { return overallAttendanceSubLabel; }
        public void setOverallAttendanceSubLabel(String overallAttendanceSubLabel) { this.overallAttendanceSubLabel = overallAttendanceSubLabel; }
        public double getOverallAttendancePercentage() { return overallAttendancePercentage; }
        public void setOverallAttendancePercentage(double overallAttendancePercentage) { this.overallAttendancePercentage = overallAttendancePercentage; }

        public String getAssessmentPerformance() { return assessmentPerformance; }
        public void setAssessmentPerformance(String assessmentPerformance) { this.assessmentPerformance = assessmentPerformance; }
        public String getAssessmentPerformanceSubLabel() { return assessmentPerformanceSubLabel; }
        public void setAssessmentPerformanceSubLabel(String assessmentPerformanceSubLabel) { this.assessmentPerformanceSubLabel = assessmentPerformanceSubLabel; }
        public double getAssessmentPerformancePercentage() { return assessmentPerformancePercentage; }
        public void setAssessmentPerformancePercentage(double assessmentPerformancePercentage) { this.assessmentPerformancePercentage = assessmentPerformancePercentage; }

        public String getAssignmentsProgress() { return assignmentsProgress; }
        public void setAssignmentsProgress(String assignmentsProgress) { this.assignmentsProgress = assignmentsProgress; }
        public String getAssignmentsProgressSubLabel() { return assignmentsProgressSubLabel; }
        public void setAssignmentsProgressSubLabel(String assignmentsProgressSubLabel) { this.assignmentsProgressSubLabel = assignmentsProgressSubLabel; }
        public double getAssignmentsProgressPercentage() { return assignmentsProgressPercentage; }
        public void setAssignmentsProgressPercentage(double assignmentsProgressPercentage) { this.assignmentsProgressPercentage = assignmentsProgressPercentage; }
    }

    public static class TimelineSlotDto {
        private String period;
        private String time;
        private String subject;
        private String teacher;
        private String status;
        private boolean isTop;

        public TimelineSlotDto() {}

        public TimelineSlotDto(String period, String time, String subject, String teacher, String status, boolean isTop) {
            this.period = period;
            this.time = time;
            this.subject = subject;
            this.teacher = teacher;
            this.status = status;
            this.isTop = isTop;
        }

        public String getPeriod() { return period; }
        public void setPeriod(String period) { this.period = period; }
        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getTeacher() { return teacher; }
        public void setTeacher(String teacher) { this.teacher = teacher; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public boolean getIsTop() { return isTop; }
        public void setIsTop(boolean isTop) { this.isTop = isTop; }
    }

    public static class UpcomingExamDto {
        private String title;
        private long daysLeft;
        private String startDate;
        private int totalSubjects;
        private String status;

        public UpcomingExamDto() {}

        public UpcomingExamDto(String title, long daysLeft, String startDate, int totalSubjects, String status) {
            this.title = title;
            this.daysLeft = daysLeft;
            this.startDate = startDate;
            this.totalSubjects = totalSubjects;
            this.status = status;
        }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public long getDaysLeft() { return daysLeft; }
        public void setDaysLeft(long daysLeft) { this.daysLeft = daysLeft; }
        public String getStartDate() { return startDate; }
        public void setStartDate(String startDate) { this.startDate = startDate; }
        public int getTotalSubjects() { return totalSubjects; }
        public void setTotalSubjects(int totalSubjects) { this.totalSubjects = totalSubjects; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class AssignmentAnalyticDto {
        private String subject;
        private String dueDate;
        private String status;

        public AssignmentAnalyticDto() {}

        public AssignmentAnalyticDto(String subject, String dueDate, String status) {
            this.subject = subject;
            this.dueDate = dueDate;
            this.status = status;
        }

        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getDueDate() { return dueDate; }
        public void setDueDate(String dueDate) { this.dueDate = dueDate; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class TeacherRosterDto {
        private Long teacherId;
        private String role;
        private String name;
        private String email;
        private String phone;
        private boolean isClassTeacher;

        public TeacherRosterDto() {}

        public TeacherRosterDto(Long teacherId, String role, String name, String email, String phone, boolean isClassTeacher) {
            this.teacherId = teacherId;
            this.role = role;
            this.name = name;
            this.email = email;
            this.phone = phone;
            this.isClassTeacher = isClassTeacher;
        }

        public Long getTeacherId() { return teacherId; }
        public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public boolean getIsClassTeacher() { return isClassTeacher; }
        public void setIsClassTeacher(boolean isClassTeacher) { this.isClassTeacher = isClassTeacher; }
    }
}
