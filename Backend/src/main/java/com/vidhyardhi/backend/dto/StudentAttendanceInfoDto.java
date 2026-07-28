package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class StudentAttendanceInfoDto {

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("student_attendance_id")
    private Long studentAttendanceId;

    @JsonProperty("roll_no")
    private String rollNo;

    private String name;

    private Boolean status; // true = Present, false = Absent, null = not recorded

    private String remarks;

    public StudentAttendanceInfoDto() {}

    public StudentAttendanceInfoDto(Long studentId, Long studentAttendanceId, String rollNo, String name, Boolean status, String remarks) {
        this.studentId = studentId;
        this.studentAttendanceId = studentAttendanceId;
        this.rollNo = rollNo;
        this.name = name;
        this.status = status;
        this.remarks = remarks;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getStudentAttendanceId() { return studentAttendanceId; }
    public void setStudentAttendanceId(Long studentAttendanceId) { this.studentAttendanceId = studentAttendanceId; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Boolean getStatus() { return status; }
    public void setStatus(Boolean status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
