package com.vidhyardhi.backend.dto;

import java.util.List;

public class TeacherConsoleClassDto {
    private Long classId;
    private String className;
    private String academicYear;
    private String classTeacher;
    private List<String> subjectsConfig;
    private Integer totalStudents;

    public TeacherConsoleClassDto() {}

    public TeacherConsoleClassDto(Long classId, String className, String academicYear, String classTeacher, List<String> subjectsConfig, Integer totalStudents) {
        this.classId = classId;
        this.className = className;
        this.academicYear = academicYear;
        this.classTeacher = classTeacher;
        this.subjectsConfig = subjectsConfig;
        this.totalStudents = totalStudents;
    }

    public Long getClassId() {
        return classId;
    }

    public void setClassId(Long classId) {
        this.classId = classId;
    }

    public String getClassName() {
        return className;
    }

    public void setClassName(String className) {
        this.className = className;
    }

    public String getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
    }

    public String getClassTeacher() {
        return classTeacher;
    }

    public void setClassTeacher(String classTeacher) {
        this.classTeacher = classTeacher;
    }

    public List<String> getSubjectsConfig() {
        return subjectsConfig;
    }

    public void setSubjectsConfig(List<String> subjectsConfig) {
        this.subjectsConfig = subjectsConfig;
    }

    public Integer getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(Integer totalStudents) {
        this.totalStudents = totalStudents;
    }
}
