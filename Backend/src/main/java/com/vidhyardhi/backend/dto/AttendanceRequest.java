package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.vidhyardhi.backend.enums.AttendanceStatus;
import java.time.LocalDate;
import java.util.List;

public class AttendanceRequest {

    @JsonProperty("date")
    private LocalDate date;

    @JsonProperty("school_class_id")
    private Long schoolClassId;

    @JsonProperty("class_section_id")
    private Long classSectionId;

    @JsonProperty("time_period_id")
    private Long timePeriodId;

    @JsonProperty("class_section_subject_id")
    private Long classSectionSubjectId;

    @JsonProperty("records")
    private List<StudentAttendanceRecord> records;

    public AttendanceRequest() {}

    public static class StudentAttendanceRecord {
        @JsonProperty("student_id")
        private Long studentId;

        @JsonProperty("status")
        private Object status;

        @JsonProperty("present")
        private Boolean present;

        @JsonProperty("absent")
        private Boolean absent;

        @JsonProperty("remarks")
        private String remarks;

        public StudentAttendanceRecord() {}

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

        public Object getStatus() { return status; }
        public void setStatus(Object status) { this.status = status; }

        public Boolean getPresent() { return present; }
        public void setPresent(Boolean present) { this.present = present; }

        public Boolean getAbsent() { return absent; }
        public void setAbsent(Boolean absent) { this.absent = absent; }

        public Boolean getStatusAsBoolean() {
            if (present != null) return present;
            if (absent != null) return !absent;
            if (status == null) return true;
            if (status instanceof Boolean) return (Boolean) status;
            if (status instanceof Number) return ((Number) status).intValue() != 0;
            String str = status.toString().trim();
            if ("1".equals(str) || "true".equalsIgnoreCase(str) || "present".equalsIgnoreCase(str)) {
                return true;
            }
            if ("0".equals(str) || "false".equalsIgnoreCase(str) || "absent".equalsIgnoreCase(str)) {
                return false;
            }
            return true;
        }

        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
    }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public Long getSchoolClassId() { return schoolClassId; }
    public void setSchoolClassId(Long schoolClassId) { this.schoolClassId = schoolClassId; }

    public Long getClassSectionId() { return classSectionId; }
    public void setClassSectionId(Long classSectionId) { this.classSectionId = classSectionId; }

    public Long getTimePeriodId() { return timePeriodId; }
    public void setTimePeriodId(Long timePeriodId) { this.timePeriodId = timePeriodId; }

    public Long getClassSectionSubjectId() { return classSectionSubjectId; }
    public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

    public List<StudentAttendanceRecord> getRecords() { return records; }
    public void setRecords(List<StudentAttendanceRecord> records) { this.records = records; }
}
