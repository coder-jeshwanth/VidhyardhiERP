package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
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
        private Boolean status;

        @JsonProperty("remarks")
        private String remarks;

        public StudentAttendanceRecord() {}

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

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
