package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class MarksResponseDto {

    private Long id;

    @JsonProperty("assessment_id")
    private Long assessmentId;

    @JsonProperty("assessment_name")
    private String assessmentName;

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("roll_no")
    private String rollNo;

    @JsonProperty("student_name")
    private String studentName;

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("subject_id")
    private Long subjectId;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("class_section_subject_id")
    private Long classSectionSubjectId;

    @JsonProperty("obtained_marks")
    private Double obtainedMarks;

    @JsonProperty("max_marks")
    private Integer maxMarks;

    @JsonProperty("grade")
    private String grade;

    public MarksResponseDto() {}

    public MarksResponseDto(Long id, Long assessmentId, String assessmentName, Long studentId, String rollNo, String studentName, Long classId, String className, Long subjectId, String subjectName, Double obtainedMarks, String grade) {
        this.id = id;
        this.assessmentId = assessmentId;
        this.assessmentName = assessmentName;
        this.studentId = studentId;
        this.rollNo = rollNo;
        this.studentName = studentName;
        this.classId = classId;
        this.className = className;
        this.subjectId = subjectId;
        this.subjectName = subjectName;
        this.obtainedMarks = obtainedMarks;
        this.grade = grade;
    }

    public MarksResponseDto(Long id, Long assessmentId, String assessmentName, Long studentId, String rollNo, String studentName, Long classId, String className, Long subjectId, String subjectName, Double obtainedMarks, Integer maxMarks, String grade) {
        this(id, assessmentId, assessmentName, studentId, rollNo, studentName, classId, className, subjectId, subjectName, obtainedMarks, grade);
        this.maxMarks = maxMarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public String getAssessmentName() { return assessmentName; }
    public void setAssessmentName(String assessmentName) { this.assessmentName = assessmentName; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Long getClassSectionSubjectId() { return classSectionSubjectId; }
    public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

    public Double getObtainedMarks() { return obtainedMarks; }
    public void setObtainedMarks(Double obtainedMarks) { this.obtainedMarks = obtainedMarks; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
}



