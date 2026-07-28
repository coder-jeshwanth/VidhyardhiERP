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
        private AttendanceStatus status;

        @JsonProperty("remarks")
        private String remarks;

        public StudentAttendanceRecord() {}

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

        public AttendanceStatus getStatus() { return status; }
        public void setStatus(AttendanceStatus status) { this.status = status; }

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
