package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.vidhyardhi.backend.enums.AttendanceStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AttendanceResponseDto {

    private Long id;
    private LocalDate date;

    @JsonProperty("school_class_id")
    private Long schoolClassId;

    @JsonProperty("school_class_name")
    private String schoolClassName;

    @JsonProperty("class_section_id")
    private Long classSectionId;

    @JsonProperty("class_section_name")
    private String classSectionName;

    @JsonProperty("time_period_id")
    private Long timePeriodId;

    @JsonProperty("time_period_name")
    private String timePeriodName;

    @JsonProperty("class_section_subject_id")
    private Long classSectionSubjectId;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("recorded_by_id")
    private Long recordedById;

    @JsonProperty("recorded_by_name")
    private String recordedByName;

    @JsonProperty("recorded_at")
    private LocalDateTime recordedAt;

    @JsonProperty("records")
    private List<StudentRecord> records;

    public AttendanceResponseDto() {}

    public AttendanceResponseDto(Long id, LocalDate date, Long schoolClassId, String schoolClassName, Long classSectionId, String classSectionName, Long timePeriodId, String timePeriodName, Long classSectionSubjectId, String subjectName, Long recordedById, String recordedByName, LocalDateTime recordedAt, List<StudentRecord> records) {
        this.id = id;
        this.date = date;
        this.schoolClassId = schoolClassId;
        this.schoolClassName = schoolClassName;
        this.classSectionId = classSectionId;
        this.classSectionName = classSectionName;
        this.timePeriodId = timePeriodId;
        this.timePeriodName = timePeriodName;
        this.classSectionSubjectId = classSectionSubjectId;
        this.subjectName = subjectName;
        this.recordedById = recordedById;
        this.recordedByName = recordedByName;
        this.recordedAt = recordedAt;
        this.records = records;
    }

    public static class StudentRecord {
        @JsonProperty("student_attendance_id")
        private Long studentAttendanceId;

        @JsonProperty("student_id")
        private Long studentId;

        @JsonProperty("roll_no")
        private String rollNo;

        @JsonProperty("student_name")
        private String studentName;

        @JsonProperty("status")
        private AttendanceStatus status;

        @JsonProperty("remarks")
        private String remarks;

        public StudentRecord() {}

        public StudentRecord(Long studentAttendanceId, Long studentId, String rollNo, String studentName, AttendanceStatus status, String remarks) {
            this.studentAttendanceId = studentAttendanceId;
            this.studentId = studentId;
            this.rollNo = rollNo;
            this.studentName = studentName;
            this.status = status;
            this.remarks = remarks;
        }

        public Long getStudentAttendanceId() { return studentAttendanceId; }
        public void setStudentAttendanceId(Long studentAttendanceId) { this.studentAttendanceId = studentAttendanceId; }

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

        public String getRollNo() { return rollNo; }
        public void setRollNo(String rollNo) { this.rollNo = rollNo; }

        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }

        public AttendanceStatus getStatus() { return status; }
        public void setStatus(AttendanceStatus status) { this.status = status; }

        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public Long getSchoolClassId() { return schoolClassId; }
    public void setSchoolClassId(Long schoolClassId) { this.schoolClassId = schoolClassId; }

    public String getSchoolClassName() { return schoolClassName; }
    public void setSchoolClassName(String schoolClassName) { this.schoolClassName = schoolClassName; }

    public Long getClassSectionId() { return classSectionId; }
    public void setClassSectionId(Long classSectionId) { this.classSectionId = classSectionId; }

    public String getClassSectionName() { return classSectionName; }
    public void setClassSectionName(String classSectionName) { this.classSectionName = classSectionName; }

    public Long getTimePeriodId() { return timePeriodId; }
    public void setTimePeriodId(Long timePeriodId) { this.timePeriodId = timePeriodId; }

    public String getTimePeriodName() { return timePeriodName; }
    public void setTimePeriodName(String timePeriodName) { this.timePeriodName = timePeriodName; }

    public Long getClassSectionSubjectId() { return classSectionSubjectId; }
    public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Long getRecordedById() { return recordedById; }
    public void setRecordedById(Long recordedById) { this.recordedById = recordedById; }

    public String getRecordedByName() { return recordedByName; }
    public void setRecordedByName(String recordedByName) { this.recordedByName = recordedByName; }

    public LocalDateTime getRecordedAt() { return recordedAt; }
    public void setRecordedAt(LocalDateTime recordedAt) { this.recordedAt = recordedAt; }

    public List<StudentRecord> getRecords() { return records; }
    public void setRecords(List<StudentRecord> records) { this.records = records; }
}
