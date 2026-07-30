package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TeacherConsoleTimetableResponseDto {
    @JsonProperty("weekly_workload")
    private String weeklyWorkload;

    @JsonProperty("today_periods")
    private String todayPeriods;

    @JsonProperty("class_teacher_role")
    private String classTeacherRole;

    @JsonProperty("has_class_timetable")
    private boolean hasClassTimetable;

    private List<TimetablePeriodRowDto> periods;

    public TeacherConsoleTimetableResponseDto() {}

    public TeacherConsoleTimetableResponseDto(String weeklyWorkload, String todayPeriods, String classTeacherRole, boolean hasClassTimetable, List<TimetablePeriodRowDto> periods) {
        this.weeklyWorkload = weeklyWorkload;
        this.todayPeriods = todayPeriods;
        this.classTeacherRole = classTeacherRole;
        this.hasClassTimetable = hasClassTimetable;
        this.periods = periods;
    }

    public String getWeeklyWorkload() { return weeklyWorkload; }
    public void setWeeklyWorkload(String weeklyWorkload) { this.weeklyWorkload = weeklyWorkload; }

    public String getTodayPeriods() { return todayPeriods; }
    public void setTodayPeriods(String todayPeriods) { this.todayPeriods = todayPeriods; }

    public String getClassTeacherRole() { return classTeacherRole; }
    public void setClassTeacherRole(String classTeacherRole) { this.classTeacherRole = classTeacherRole; }

    public boolean getHasClassTimetable() { return hasClassTimetable; }
    public void setHasClassTimetable(boolean hasClassTimetable) { this.hasClassTimetable = hasClassTimetable; }

    public List<TimetablePeriodRowDto> getPeriods() { return periods; }
    public void setPeriods(List<TimetablePeriodRowDto> periods) { this.periods = periods; }
}
