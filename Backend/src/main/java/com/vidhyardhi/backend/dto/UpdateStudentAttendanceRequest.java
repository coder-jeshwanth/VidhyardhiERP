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

    @com.fasterxml.jackson.annotation.JsonSetter("status")
    public void setStatus(Object statusObj) {
        if (statusObj == null) {
            this.status = true;
            return;
        }
        if (statusObj instanceof Boolean) {
            this.status = (Boolean) statusObj;
            return;
        }
        if (statusObj instanceof Number) {
            this.status = ((Number) statusObj).intValue() == 1;
            return;
        }
        String str = statusObj.toString().trim().toUpperCase();
        if ("PRESENT".equals(str) || "P".equals(str) || "1".equals(str) || "TRUE".equals(str)) {
            this.status = true;
        } else if ("ABSENT".equals(str) || "A".equals(str) || "0".equals(str) || "FALSE".equals(str)) {
            this.status = false;
        } else {
            this.status = true;
        }
    }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
