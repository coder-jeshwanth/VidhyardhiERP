package com.vidhyardhi.backend.dto;

import java.util.List;

public class TeacherConsoleClassDetailsDto {
    private Long classId;
    private String className;
    private String academicYear;
    private String classTeacher;
    private Integer totalSubjects;
    private List<TeacherConsoleSubjectDto> subjects;

    public TeacherConsoleClassDetailsDto() {}

    public TeacherConsoleClassDetailsDto(Long classId, String className, String academicYear, String classTeacher, Integer totalSubjects, List<TeacherConsoleSubjectDto> subjects) {
        this.classId = classId;
        this.className = className;
        this.academicYear = academicYear;
        this.classTeacher = classTeacher;
        this.totalSubjects = totalSubjects;
        this.subjects = subjects;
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

    public Integer getTotalSubjects() {
        return totalSubjects;
    }

    public void setTotalSubjects(Integer totalSubjects) {
        this.totalSubjects = totalSubjects;
    }

    public List<TeacherConsoleSubjectDto> getSubjects() {
        return subjects;
    }

    public void setSubjects(List<TeacherConsoleSubjectDto> subjects) {
        this.subjects = subjects;
    }
}
