package com.vidhyardhi.backend.dto;

public class TeacherConsoleStudentDetailsDto {
    private String fullName;
    private String rollNo;
    private String gender;
    private String dateOfBirth;
    private String className;
    private String academicYear;
    private String accountStatus;
    private String fatherName;
    private String fatherPhone;
    private String fatherEmail;
    private String motherName;
    private String motherPhone;
    private String motherEmail;
    private String guardianName;
    private String guardianPhone;
    private String guardianEmail;

    public TeacherConsoleStudentDetailsDto() {}

    public TeacherConsoleStudentDetailsDto(String fullName, String rollNo, String gender, String dateOfBirth, String className, String academicYear, String accountStatus, String fatherName, String fatherPhone, String fatherEmail, String motherName, String motherPhone, String motherEmail, String guardianName, String guardianPhone, String guardianEmail) {
        this.fullName = fullName;
        this.rollNo = rollNo;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
        this.className = className;
        this.academicYear = academicYear;
        this.accountStatus = accountStatus;
        this.fatherName = fatherName;
        this.fatherPhone = fatherPhone;
        this.fatherEmail = fatherEmail;
        this.motherName = motherName;
        this.motherPhone = motherPhone;
        this.motherEmail = motherEmail;
        this.guardianName = guardianName;
        this.guardianPhone = guardianPhone;
        this.guardianEmail = guardianEmail;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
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

    public String getAccountStatus() {
        return accountStatus;
    }

    public void setAccountStatus(String accountStatus) {
        this.accountStatus = accountStatus;
    }

    public String getFatherName() {
        return fatherName;
    }

    public void setFatherName(String fatherName) {
        this.fatherName = fatherName;
    }

    public String getFatherPhone() {
        return fatherPhone;
    }

    public void setFatherPhone(String fatherPhone) {
        this.fatherPhone = fatherPhone;
    }

    public String getFatherEmail() {
        return fatherEmail;
    }

    public void setFatherEmail(String fatherEmail) {
        this.fatherEmail = fatherEmail;
    }

    public String getMotherName() {
        return motherName;
    }

    public void setMotherName(String motherName) {
        this.motherName = motherName;
    }

    public String getMotherPhone() {
        return motherPhone;
    }

    public void setMotherPhone(String motherPhone) {
        this.motherPhone = motherPhone;
    }

    public String getMotherEmail() {
        return motherEmail;
    }

    public void setMotherEmail(String motherEmail) {
        this.motherEmail = motherEmail;
    }

    public String getGuardianName() {
        return guardianName;
    }

    public void setGuardianName(String guardianName) {
        this.guardianName = guardianName;
    }

    public String getGuardianPhone() {
        return guardianPhone;
    }

    public void setGuardianPhone(String guardianPhone) {
        this.guardianPhone = guardianPhone;
    }

    public String getGuardianEmail() {
        return guardianEmail;
    }

    public void setGuardianEmail(String guardianEmail) {
        this.guardianEmail = guardianEmail;
    }
}
