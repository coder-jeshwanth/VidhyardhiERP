package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import java.util.List;

public class TeacherDashboardResponseDto {

    @JsonProperty("overview")
    private OverviewDto overview;

    @JsonProperty("timeline")
    private TimelineDto timeline;

    @JsonProperty("birthdays")
    private BirthdaysDto birthdays;

    @JsonProperty("assessment_progress")
    private AssessmentProgressDto assessmentProgress;

    @JsonProperty("assignments")
    private AssignmentsTrackerDto assignments;

    public TeacherDashboardResponseDto() {}

    public TeacherDashboardResponseDto(
            OverviewDto overview,
            TimelineDto timeline,
            BirthdaysDto birthdays,
            AssessmentProgressDto assessmentProgress,
            AssignmentsTrackerDto assignments) {
        this.overview = overview;
        this.timeline = timeline;
        this.birthdays = birthdays;
        this.assessmentProgress = assessmentProgress;
        this.assignments = assignments;
    }

    public OverviewDto getOverview() { return overview; }
    public void setOverview(OverviewDto overview) { this.overview = overview; }

    public TimelineDto getTimeline() { return timeline; }
    public void setTimeline(TimelineDto timeline) { this.timeline = timeline; }

    public BirthdaysDto getBirthdays() { return birthdays; }
    public void setBirthdays(BirthdaysDto birthdays) { this.birthdays = birthdays; }

    public AssessmentProgressDto getAssessmentProgress() { return assessmentProgress; }
    public void setAssessmentProgress(AssessmentProgressDto assessmentProgress) { this.assessmentProgress = assessmentProgress; }

    public AssignmentsTrackerDto getAssignments() { return assignments; }
    public void setAssignments(AssignmentsTrackerDto assignments) { this.assignments = assignments; }

    // --- Sub DTOs ---

    public static class OverviewDto {
        @JsonProperty("assigned_classes_count")
        private Integer assignedClassesCount;

        @JsonProperty("assigned_class_names")
        private List<String> assignedClassNames;

        @JsonProperty("subjects_handled_count")
        private Integer subjectsHandledCount;

        @JsonProperty("assigned_subject_names")
        private List<String> assignedSubjectNames;

        @JsonProperty("total_students_count")
        private Integer totalStudentsCount;

        @JsonProperty("students_per_class")
        private List<ClassStudentCountDto> studentsPerClass;

        public OverviewDto() {}

        public OverviewDto(Integer assignedClassesCount, List<String> assignedClassNames, Integer subjectsHandledCount, List<String> assignedSubjectNames, Integer totalStudentsCount, List<ClassStudentCountDto> studentsPerClass) {
            this.assignedClassesCount = assignedClassesCount;
            this.assignedClassNames = assignedClassNames;
            this.subjectsHandledCount = subjectsHandledCount;
            this.assignedSubjectNames = assignedSubjectNames;
            this.totalStudentsCount = totalStudentsCount;
            this.studentsPerClass = studentsPerClass;
        }

        public Integer getAssignedClassesCount() { return assignedClassesCount; }
        public void setAssignedClassesCount(Integer assignedClassesCount) { this.assignedClassesCount = assignedClassesCount; }

        public List<String> getAssignedClassNames() { return assignedClassNames; }
        public void setAssignedClassNames(List<String> assignedClassNames) { this.assignedClassNames = assignedClassNames; }

        public Integer getSubjectsHandledCount() { return subjectsHandledCount; }
        public void setSubjectsHandledCount(Integer subjectsHandledCount) { this.subjectsHandledCount = subjectsHandledCount; }

        public List<String> getAssignedSubjectNames() { return assignedSubjectNames; }
        public void setAssignedSubjectNames(List<String> assignedSubjectNames) { this.assignedSubjectNames = assignedSubjectNames; }

        public Integer getTotalStudentsCount() { return totalStudentsCount; }
        public void setTotalStudentsCount(Integer totalStudentsCount) { this.totalStudentsCount = totalStudentsCount; }

        public List<ClassStudentCountDto> getStudentsPerClass() { return studentsPerClass; }
        public void setStudentsPerClass(List<ClassStudentCountDto> studentsPerClass) { this.studentsPerClass = studentsPerClass; }
    }

    public static class ClassStudentCountDto {
        @JsonProperty("class_name")
        private String className;
        private Integer count;
        private Double percentage;

        public ClassStudentCountDto() {}

        public ClassStudentCountDto(String className, Integer count, Double percentage) {
            this.className = className;
            this.count = count;
            this.percentage = percentage;
        }

        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }

        public Integer getCount() { return count; }
        public void setCount(Integer count) { this.count = count; }

        public Double getPercentage() { return percentage; }
        public void setPercentage(Double percentage) { this.percentage = percentage; }
    }

    public static class TimelineDto {
        @JsonProperty("date_string")
        private String dateString;

        @JsonProperty("active_period_name")
        private String activePeriodName;

        private List<TimetablePeriodDto> periods;

        public TimelineDto() {}

        public TimelineDto(String dateString, String activePeriodName, List<TimetablePeriodDto> periods) {
            this.dateString = dateString;
            this.activePeriodName = activePeriodName;
            this.periods = periods;
        }

        public String getDateString() { return dateString; }
        public void setDateString(String dateString) { this.dateString = dateString; }

        public String getActivePeriodName() { return activePeriodName; }
        public void setActivePeriodName(String activePeriodName) { this.activePeriodName = activePeriodName; }

        public List<TimetablePeriodDto> getPeriods() { return periods; }
        public void setPeriods(List<TimetablePeriodDto> periods) { this.periods = periods; }
    }

    public static class TimetablePeriodDto {
        @JsonProperty("period_name")
        private String periodName;

        @JsonProperty("start_time")
        private String startTime;

        @JsonProperty("subject_name")
        private String subjectName;
        private String status;

        public TimetablePeriodDto() {}

        public TimetablePeriodDto(String periodName, String startTime, String subjectName, String status) {
            this.periodName = periodName;
            this.startTime = startTime;
            this.subjectName = subjectName;
            this.status = status;
        }

        public String getPeriodName() { return periodName; }
        public void setPeriodName(String periodName) { this.periodName = periodName; }

        public String getStartTime() { return startTime; }
        public void setStartTime(String startTime) { this.startTime = startTime; }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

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

        @JsonProperty("class_name")
        private String className;

        @JsonProperty("date_of_birth")
        private LocalDate dateOfBirth;

        private Integer age;
        private String status;

        public BirthdayItemDto() {}

        public BirthdayItemDto(String name, String className, LocalDate dateOfBirth, Integer age, String status) {
            this.name = name;
            this.className = className;
            this.dateOfBirth = dateOfBirth;
            this.age = age;
            this.status = status;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }

        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }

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

        @JsonProperty("pending_marks_alert")
        private String pendingMarksAlert;

        @JsonProperty("pending_marks_count")
        private Long pendingMarksCount;

        public AssessmentProgressDto() {}

        public AssessmentProgressDto(Long totalExams, Long completedExams, Long ongoingExams, Long upcomingExams, Double completedPercentage, Double ongoingPercentage, Double upcomingPercentage, String pendingMarksAlert, Long pendingMarksCount) {
            this.totalExams = totalExams;
            this.completedExams = completedExams;
            this.ongoingExams = ongoingExams;
            this.upcomingExams = upcomingExams;
            this.completedPercentage = completedPercentage;
            this.ongoingPercentage = ongoingPercentage;
            this.upcomingPercentage = upcomingPercentage;
            this.pendingMarksAlert = pendingMarksAlert;
            this.pendingMarksCount = pendingMarksCount;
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

        public String getPendingMarksAlert() { return pendingMarksAlert; }
        public void setPendingMarksAlert(String pendingMarksAlert) { this.pendingMarksAlert = pendingMarksAlert; }

        public Long getPendingMarksCount() { return pendingMarksCount; }
        public void setPendingMarksCount(Long pendingMarksCount) { this.pendingMarksCount = pendingMarksCount; }
    }

    public static class AssignmentsTrackerDto {
        @JsonProperty("active_assignments_count")
        private Integer activeAssignmentsCount;
        private List<AssignmentItemDto> list;

        public AssignmentsTrackerDto() {}

        public AssignmentsTrackerDto(Integer activeAssignmentsCount, List<AssignmentItemDto> list) {
            this.activeAssignmentsCount = activeAssignmentsCount;
            this.list = list;
        }

        public Integer getActiveAssignmentsCount() { return activeAssignmentsCount; }
        public void setActiveAssignmentsCount(Integer activeAssignmentsCount) { this.activeAssignmentsCount = activeAssignmentsCount; }

        public List<AssignmentItemDto> getList() { return list; }
        public void setList(List<AssignmentItemDto> list) { this.list = list; }
    }

    public static class AssignmentItemDto {
        @JsonProperty("assignment_id")
        private Long assignmentId;

        @JsonProperty("class_name")
        private String className;
        private String title;

        @JsonProperty("submitted_count")
        private Integer submittedCount;

        @JsonProperty("total_count")
        private Integer totalCount;

        @JsonProperty("pending_count")
        private Integer pendingCount;

        @JsonProperty("done_percentage")
        private Double donePercentage;

        @JsonProperty("due_date")
        private LocalDate dueDate;

        public AssignmentItemDto() {}

        public AssignmentItemDto(Long assignmentId, String className, String title, Integer submittedCount, Integer totalCount, Integer pendingCount, Double donePercentage, LocalDate dueDate) {
            this.assignmentId = assignmentId;
            this.className = className;
            this.title = title;
            this.submittedCount = submittedCount;
            this.totalCount = totalCount;
            this.pendingCount = pendingCount;
            this.donePercentage = donePercentage;
            this.dueDate = dueDate;
        }

        public Long getAssignmentId() { return assignmentId; }
        public void setAssignmentId(Long assignmentId) { this.assignmentId = assignmentId; }

        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public Integer getSubmittedCount() { return submittedCount; }
        public void setSubmittedCount(Integer submittedCount) { this.submittedCount = submittedCount; }

        public Integer getTotalCount() { return totalCount; }
        public void setTotalCount(Integer totalCount) { this.totalCount = totalCount; }

        public Integer getPendingCount() { return pendingCount; }
        public void setPendingCount(Integer pendingCount) { this.pendingCount = pendingCount; }

        public Double getDonePercentage() { return donePercentage; }
        public void setDonePercentage(Double donePercentage) { this.donePercentage = donePercentage; }

        public LocalDate getDueDate() { return dueDate; }
        public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    }
}
