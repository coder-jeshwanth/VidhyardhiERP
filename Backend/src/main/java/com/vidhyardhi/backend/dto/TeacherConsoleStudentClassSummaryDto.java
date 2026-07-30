package com.vidhyardhi.backend.dto;

public class TeacherConsoleStudentClassSummaryDto {
    private Long classId;
    private String className;
    private String academicYear;
    private Integer totalEnrolled;
    private Integer activeStudents;
    private Integer inactiveStudents;

    public TeacherConsoleStudentClassSummaryDto() {}

    public TeacherConsoleStudentClassSummaryDto(Long classId, String className, String academicYear, Integer totalEnrolled, Integer activeStudents, Integer inactiveStudents) {
        this.classId = classId;
        this.className = className;
        this.academicYear = academicYear;
        this.totalEnrolled = totalEnrolled;
        this.activeStudents = activeStudents;
        this.inactiveStudents = inactiveStudents;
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
}
