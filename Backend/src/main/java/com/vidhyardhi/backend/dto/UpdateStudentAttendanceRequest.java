package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class UpdateStudentAttendanceRequest {

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("attendance_id")
    private Long attendanceId;

    private Boolean status; // true = Present, false = Absent

    private String remarks;

    public UpdateStudentAttendanceRequest() {}

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getAttendanceId() { return attendanceId; }
    public void setAttendanceId(Long attendanceId) { this.attendanceId = attendanceId; }

    public Boolean getStatus() { return status; }
    public void setStatus(Boolean status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
