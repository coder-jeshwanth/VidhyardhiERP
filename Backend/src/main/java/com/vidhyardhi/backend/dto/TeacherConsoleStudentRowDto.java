package com.vidhyardhi.backend.dto;

public class TeacherConsoleStudentRowDto {
    private Long studentId;
    private String studentName;
    private String rollNo;
    private String gender;
    private String dateOfBirth;
    private String parentName;
    private String parentPhone;
    private String status;

    public TeacherConsoleStudentRowDto() {}

    public TeacherConsoleStudentRowDto(Long studentId, String studentName, String rollNo, String gender, String dateOfBirth, String parentName, String parentPhone, String status) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.rollNo = rollNo;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
        this.parentName = parentName;
        this.parentPhone = parentPhone;
        this.status = status;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getRollNo() {
        return rollNo;
    }

    public void setRollNo(String rollNo) {
        this.rollNo = rollNo;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(String dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getParentName() {
        return parentName;
    }

    public void setParentName(String parentName) {
        this.parentName = parentName;
    }

    public String getParentPhone() {
        return parentPhone;
    }

    public void setParentPhone(String parentPhone) {
        this.parentPhone = parentPhone;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
