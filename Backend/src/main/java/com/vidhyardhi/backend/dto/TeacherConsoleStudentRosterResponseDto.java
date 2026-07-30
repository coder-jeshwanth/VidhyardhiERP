package com.vidhyardhi.backend.dto;

import java.util.List;

public class TeacherConsoleStudentRosterResponseDto {
    private Long classId;
    private String className;
    private String academicYear;
    private Integer totalEnrolled;
    private List<TeacherConsoleStudentRowDto> students;

    public TeacherConsoleStudentRosterResponseDto() {}

    public TeacherConsoleStudentRosterResponseDto(Long classId, String className, String academicYear, Integer totalEnrolled, List<TeacherConsoleStudentRowDto> students) {
        this.classId = classId;
        this.className = className;
        this.academicYear = academicYear;
        this.totalEnrolled = totalEnrolled;
        this.students = students;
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

    public Integer getTotalEnrolled() {
        return totalEnrolled;
    }

    public void setTotalEnrolled(Integer totalEnrolled) {
        this.totalEnrolled = totalEnrolled;
    }

    public List<TeacherConsoleStudentRowDto> getStudents() {
        return students;
    }

    public void setStudents(List<TeacherConsoleStudentRowDto> students) {
        this.students = students;
    }
}
