package com.vidhyardhi.backend.dto;

import java.util.List;

public class TeacherConsoleStudentOverviewResponseDto {
    private Integer totalStudents;
    private Integer activeStudents;
    private Integer inactiveStudents;
    private List<TeacherConsoleStudentClassSummaryDto> classes;

    public TeacherConsoleStudentOverviewResponseDto() {}

    public TeacherConsoleStudentOverviewResponseDto(Integer totalStudents, Integer activeStudents, Integer inactiveStudents, List<TeacherConsoleStudentClassSummaryDto> classes) {
        this.totalStudents = totalStudents;
        this.activeStudents = activeStudents;
        this.inactiveStudents = inactiveStudents;
        this.classes = classes;
    }

    public Integer getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(Integer totalStudents) {
        this.totalStudents = totalStudents;
    }

    public Integer getActiveStudents() {
        return activeStudents;
    }

    public void setActiveStudents(Integer activeStudents) {
        this.activeStudents = activeStudents;
    }

    public Integer getInactiveStudents() {
        return inactiveStudents;
    }

    public void setInactiveStudents(Integer inactiveStudents) {
        this.inactiveStudents = inactiveStudents;
    }

    public List<TeacherConsoleStudentClassSummaryDto> getClasses() {
        return classes;
    }

    public void setClasses(List<TeacherConsoleStudentClassSummaryDto> classes) {
        this.classes = classes;
    }
}
