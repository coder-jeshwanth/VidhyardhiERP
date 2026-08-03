package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import java.util.List;

public class AdminDashboardResponseDto {

    @JsonProperty("students")
    private DemographicSplit students;

    @JsonProperty("faculty")
    private DemographicSplit faculty;

    @JsonProperty("admins")
    private DemographicSplit admins;

    @JsonProperty("attendance_trend")
    private List<AttendanceTrendDto> attendanceTrend;

    @JsonProperty("class_performance")
    private List<ClassPerformanceDto> classPerformance;

    @JsonProperty("assessment_progress")
    private AssessmentProgressDto assessmentProgress;

    @JsonProperty("pending_marks_count")
    private Long pendingMarksCount;

    @JsonProperty("birthdays")
    private BirthdaysDto birthdays;

    public AdminDashboardResponseDto() {}

    public AdminDashboardResponseDto(
            DemographicSplit students,
            DemographicSplit faculty,
            DemographicSplit admins,
            List<AttendanceTrendDto> attendanceTrend,
            List<ClassPerformanceDto> classPerformance,
            AssessmentProgressDto assessmentProgress,
            Long pendingMarksCount,
            BirthdaysDto birthdays) {
        this.students = students;
        this.faculty = faculty;
        this.admins = admins;
        this.attendanceTrend = attendanceTrend;
        this.classPerformance = classPerformance;
        this.assessmentProgress = assessmentProgress;
        this.pendingMarksCount = pendingMarksCount;
        this.birthdays = birthdays;
    }

    public DemographicSplit getStudents() { return students; }
    public void setStudents(DemographicSplit students) { this.students = students; }

    public DemographicSplit getFaculty() { return faculty; }
    public void setFaculty(DemographicSplit faculty) { this.faculty = faculty; }

    public DemographicSplit getAdmins() { return admins; }
    public void setAdmins(DemographicSplit admins) { this.admins = admins; }

    public List<AttendanceTrendDto> getAttendanceTrend() { return attendanceTrend; }
    public void setAttendanceTrend(List<AttendanceTrendDto> attendanceTrend) { this.attendanceTrend = attendanceTrend; }

    public List<ClassPerformanceDto> getClassPerformance() { return classPerformance; }
    public void setClassPerformance(List<ClassPerformanceDto> classPerformance) { this.classPerformance = classPerformance; }

    public AssessmentProgressDto getAssessmentProgress() { return assessmentProgress; }
    public void setAssessmentProgress(AssessmentProgressDto assessmentProgress) { this.assessmentProgress = assessmentProgress; }

    public Long getPendingMarksCount() { return pendingMarksCount; }
    public void setPendingMarksCount(Long pendingMarksCount) { this.pendingMarksCount = pendingMarksCount; }

    // --- Sub DTOs ---

    public static class DemographicSplit {
        private Long total;

        @JsonProperty("male_count")
        private Long maleCount;

        @JsonProperty("female_count")
        private Long femaleCount;

        @JsonProperty("others_count")
        private Long othersCount;

        @JsonProperty("male_percentage")
        private Double malePercentage;

        @JsonProperty("female_percentage")
        private Double femalePercentage;

        @JsonProperty("others_percentage")
        private Double othersPercentage;

        public DemographicSplit() {}

        public DemographicSplit(Long total, Long maleCount, Long femaleCount, Long othersCount,
                                Double malePercentage, Double femalePercentage, Double othersPercentage) {
            this.total = total;
            this.maleCount = maleCount;
            this.femaleCount = femaleCount;
            this.othersCount = othersCount;
            this.malePercentage = malePercentage;
            this.femalePercentage = femalePercentage;
            this.othersPercentage = othersPercentage;
        }

        public Long getTotal() { return total; }
        public void setTotal(Long total) { this.total = total; }

        public Long getMaleCount() { return maleCount; }
        public void setMaleCount(Long maleCount) { this.maleCount = maleCount; }

        public Long getFemaleCount() { return femaleCount; }
        public void setFemaleCount(Long femaleCount) { this.femaleCount = femaleCount; }

        public Long getOthersCount() { return othersCount; }
        public void setOthersCount(Long othersCount) { this.othersCount = othersCount; }

        public Double getMalePercentage() { return malePercentage; }
        public void setMalePercentage(Double malePercentage) { this.malePercentage = malePercentage; }

        public Double getFemalePercentage() { return femalePercentage; }
        public void setFemalePercentage(Double femalePercentage) { this.femalePercentage = femalePercentage; }

        public Double getOthersPercentage() { return othersPercentage; }
        public void setOthersPercentage(Double othersPercentage) { this.othersPercentage = othersPercentage; }
    }

    public static class AttendanceTrendDto {
        private String day;

        @JsonProperty("present_percentage")
        private Double presentPercentage;

        @JsonProperty("absent_percentage")
        private Double absentPercentage;

        public AttendanceTrendDto() {}

        public AttendanceTrendDto(String day, Double presentPercentage, Double absentPercentage) {
            this.day = day;
            this.presentPercentage = presentPercentage;
            this.absentPercentage = absentPercentage;
        }

        public String getDay() { return day; }
        public void setDay(String day) { this.day = day; }

        public Double getPresentPercentage() { return presentPercentage; }
        public void setPresentPercentage(Double presentPercentage) { this.presentPercentage = presentPercentage; }

        public Double getAbsentPercentage() { return absentPercentage; }
        public void setAbsentPercentage(Double absentPercentage) { this.absentPercentage = absentPercentage; }
    }

    public static class ClassPerformanceDto {
        @JsonProperty("class_id")
        private Long classId;

        @JsonProperty("class_name")
        private String className;

        @JsonProperty("average_percentage")
        private Double averagePercentage;

        private String status;

        public ClassPerformanceDto() {}

        public ClassPerformanceDto(Long classId, String className, Double averagePercentage, String status) {
            this.classId = classId;
            this.className = className;
            this.averagePercentage = averagePercentage;
            this.status = status;
        }

        public Long getClassId() { return classId; }
        public void setClassId(Long classId) { this.classId = classId; }

        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }

        public Double getAveragePercentage() { return averagePercentage; }
        public void setAveragePercentage(Double averagePercentage) { this.averagePercentage = averagePercentage; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class AssessmentProgressDto {
        @JsonProperty("total_exams")
        private Long totalExams;

        @JsonProperty("completed_exams")
        private Long completedExams;

        @JsonProperty("ongoing_exams")
        private Long ongoingExams;

        @JsonProperty("upcoming_exams")
        private Long upcomingExams;

        @JsonProperty("completed_percentage")
        private Double completedPercentage;

        @JsonProperty("ongoing_percentage")
        private Double ongoingPercentage;

        @JsonProperty("upcoming_percentage")
        private Double upcomingPercentage;

        public AssessmentProgressDto() {}

        public AssessmentProgressDto(Long totalExams, Long completedExams, Long ongoingExams, Long upcomingExams,
                                     Double completedPercentage, Double ongoingPercentage, Double upcomingPercentage) {
            this.totalExams = totalExams;
            this.completedExams = completedExams;
            this.ongoingExams = ongoingExams;
            this.upcomingExams = upcomingExams;
            this.completedPercentage = completedPercentage;
            this.ongoingPercentage = ongoingPercentage;
            this.upcomingPercentage = upcomingPercentage;
        }

        public Long getTotalExams() { return totalExams; }
        public void setTotalExams(Long totalExams) { this.totalExams = totalExams; }

        public Long getCompletedExams() { return completedExams; }
        public void setCompletedExams(Long completedExams) { this.completedExams = completedExams; }

        public Long getOngoingExams() { return ongoingExams; }
        public void setOngoingExams(Long ongoingExams) { this.ongoingExams = ongoingExams; }

        public Long getUpcomingExams() { return upcomingExams; }
        public void setUpcomingExams(Long upcomingExams) { this.upcomingExams = upcomingExams; }

        public Double getCompletedPercentage() { return completedPercentage; }
        public void setCompletedPercentage(Double completedPercentage) { this.completedPercentage = completedPercentage; }

        public Double getOngoingPercentage() { return ongoingPercentage; }
        public void setOngoingPercentage(Double ongoingPercentage) { this.ongoingPercentage = ongoingPercentage; }

        public Double getUpcomingPercentage() { return upcomingPercentage; }
        public void setUpcomingPercentage(Double upcomingPercentage) { this.upcomingPercentage = upcomingPercentage; }
    }

    public BirthdaysDto getBirthdays() { return birthdays; }
    public void setBirthdays(BirthdaysDto birthdays) { this.birthdays = birthdays; }

    public static class BirthdaysDto {
        @JsonProperty("today_count")
        private Long todayCount;

        @JsonProperty("tomorrow_count")
        private Long tomorrowCount;

        @JsonProperty("this_week_count")
        private Long thisWeekCount;

        @JsonProperty("this_month_count")
        private Long thisMonthCount;

        private List<BirthdayItemDto> list;

        public BirthdaysDto() {}

        public BirthdaysDto(Long todayCount, Long tomorrowCount, Long thisWeekCount, Long thisMonthCount, List<BirthdayItemDto> list) {
            this.todayCount = todayCount;
            this.tomorrowCount = tomorrowCount;
            this.thisWeekCount = thisWeekCount;
            this.thisMonthCount = thisMonthCount;
            this.list = list;
        }

        public Long getTodayCount() { return todayCount; }
        public void setTodayCount(Long todayCount) { this.todayCount = todayCount; }

        public Long getTomorrowCount() { return tomorrowCount; }
        public void setTomorrowCount(Long tomorrowCount) { this.tomorrowCount = tomorrowCount; }

        public Long getThisWeekCount() { return thisWeekCount; }
        public void setThisWeekCount(Long thisWeekCount) { this.thisWeekCount = thisWeekCount; }

        public Long getThisMonthCount() { return thisMonthCount; }
        public void setThisMonthCount(Long thisMonthCount) { this.thisMonthCount = thisMonthCount; }

        public List<BirthdayItemDto> getList() { return list; }
        public void setList(List<BirthdayItemDto> list) { this.list = list; }
    }

    public static class BirthdayItemDto {
        private String name;
        private String role; // "Student" or "Faculty"

        @JsonProperty("class_or_department")
        private String classOrDepartment;

        @JsonProperty("date_of_birth")
        private LocalDate dateOfBirth;

        private Integer age;
        private String status; // "Celebrated Today", "Upcoming Tomorrow", "Upcoming"

        public BirthdayItemDto() {}

        public BirthdayItemDto(String name, String role, String classOrDepartment, LocalDate dateOfBirth, Integer age, String status) {
            this.name = name;
            this.role = role;
            this.classOrDepartment = classOrDepartment;
            this.dateOfBirth = dateOfBirth;
            this.age = age;
            this.status = status;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }

        public String getClassOrDepartment() { return classOrDepartment; }
        public void setClassOrDepartment(String classOrDepartment) { this.classOrDepartment = classOrDepartment; }

        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
