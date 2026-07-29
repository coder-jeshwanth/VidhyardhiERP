package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class MarksRequest {

    @JsonProperty("assessment_id")
    private Long assessmentId;

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("subject_id")
    private Long subjectId;

    @JsonProperty("class_section_subject_id")
    private Long classSectionSubjectId;

    @JsonProperty("obtained_marks")
    private Double obtainedMarks;

    public MarksRequest() {}

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public Long getSubjectId() { return subjectId != null ? subjectId : classSectionSubjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public Long getClassSectionSubjectId() { return classSectionSubjectId != null ? classSectionSubjectId : subjectId; }
    public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

    public Double getObtainedMarks() { return obtainedMarks; }
    public void setObtainedMarks(Double obtainedMarks) { this.obtainedMarks = obtainedMarks; }
}
