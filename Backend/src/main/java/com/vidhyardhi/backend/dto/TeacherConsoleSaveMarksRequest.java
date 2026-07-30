package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TeacherConsoleSaveMarksRequest {
    @JsonProperty("assessment_id")
    private Long assessmentId;

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("subject_id")
    private Long subjectId;

    private List<Record> records;

    public static class Record {
        @JsonProperty("student_id")
        private Long studentId;

        @JsonProperty("obtained_marks")
        private Double obtainedMarks;

        public Record() {}

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

        public Double getObtainedMarks() { return obtainedMarks; }
        public void setObtainedMarks(Double obtainedMarks) { this.obtainedMarks = obtainedMarks; }
    }

    public TeacherConsoleSaveMarksRequest() {}

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public List<Record> getRecords() { return records; }
    public void setRecords(List<Record> records) { this.records = records; }
}
