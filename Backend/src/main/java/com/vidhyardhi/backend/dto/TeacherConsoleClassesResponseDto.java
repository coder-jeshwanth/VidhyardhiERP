package com.vidhyardhi.backend.dto;

import java.util.List;

public class TeacherConsoleClassesResponseDto {
    private Integer totalClasses;
    private Integer totalSubjects;
    private Integer totalStudents;
    private List<TeacherConsoleClassDto> classes;

    public TeacherConsoleClassesResponseDto() {}

    public TeacherConsoleClassesResponseDto(Integer totalClasses, Integer totalSubjects, Integer totalStudents, List<TeacherConsoleClassDto> classes) {
        this.totalClasses = totalClasses;
        this.totalSubjects = totalSubjects;
        this.totalStudents = totalStudents;
        this.classes = classes;
    }

    public Integer getTotalClasses() {
        return totalClasses;
    }

    public void setTotalClasses(Integer totalClasses) {
        this.totalClasses = totalClasses;
    }

    public Integer getTotalSubjects() {
        return totalSubjects;
    }

    public void setTotalSubjects(Integer totalSubjects) {
        this.totalSubjects = totalSubjects;
    }

    public Integer getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(Integer totalStudents) {
        this.totalStudents = totalStudents;
    }

    public List<TeacherConsoleClassDto> getClasses() {
        return classes;
    }

    public void setClasses(List<TeacherConsoleClassDto> classes) {
        this.classes = classes;
    }
}
