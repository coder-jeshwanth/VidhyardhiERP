package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;

public class AssignmentResponseDto {

    private Long id;

    private String title;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("teacher_name")
    private String teacherName;

    @JsonProperty("due_date")
    private LocalDate dueDate;

    @JsonProperty("submitted_count")
    private long submittedCount;

    @JsonProperty("total_students")
    private long totalStudents;

    @JsonProperty("submission_percentage")
    private double submissionPercentage;

    @JsonProperty("school_class_id")
    private Long schoolClassId;

    @JsonProperty("subject_id")
    private Long subjectId;

    @JsonProperty("teacher_id")
    private Long teacherId;

    @JsonProperty("is_accepting")
    private Boolean isAccepting = true;

    @JsonProperty("is_editable")
    private Boolean isEditable = false;

    private String status;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("academic_year")
    private String academicYear;

    public AssignmentResponseDto() {}

    public AssignmentResponseDto(Long id, String title, String className, String subjectName, String teacherName, LocalDate dueDate, long submittedCount, long totalStudents, double submissionPercentage, String status) {
        this.id = id;
        this.title = title;
        this.className = className;
        this.subjectName = subjectName;
        this.teacherName = teacherName;
        this.dueDate = dueDate;
        this.submittedCount = submittedCount;
        this.totalStudents = totalStudents;
        this.submissionPercentage = submissionPercentage;
        this.status = status;
        this.isAccepting = true;
        this.isEditable = false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public long getSubmittedCount() { return submittedCount; }
    public void setSubmittedCount(long submittedCount) { this.submittedCount = submittedCount; }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public double getSubmissionPercentage() { return submissionPercentage; }
    public void setSubmissionPercentage(double submissionPercentage) { this.submissionPercentage = submissionPercentage; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getSchoolClassId() { return schoolClassId; }
    public void setSchoolClassId(Long schoolClassId) { this.schoolClassId = schoolClassId; }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public Boolean getIsAccepting() { return isAccepting != null ? isAccepting : true; }
    public void setIsAccepting(Boolean isAccepting) { this.isAccepting = isAccepting; }

    public Boolean getIsEditable() { return isEditable != null ? isEditable : false; }
    public void setIsEditable(Boolean isEditable) { this.isEditable = isEditable; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }
}
