package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class SubjectResponseDto {

    private Long id;

    @JsonProperty("subject_id")
    private Long subjectId;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("is_active")
    private Boolean isActive;

    @JsonProperty("class_section_subject_id")
    private Long classSectionSubjectId;

    @JsonProperty("teacher_id")
    private Long teacherId;

    @JsonProperty("user_id")
    private Long userId;

    @JsonProperty("teacher_user_id")
    private Long teacherUserId;

    @JsonProperty("teacher_name")
    private String teacherName;

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("class_section_id")
    private Long classSectionId;

    @JsonProperty("section_name")
    private String sectionName;

    public SubjectResponseDto() {}

    public SubjectResponseDto(Long id, String subjectName, Boolean isActive) {
        this.id = id;
        this.subjectId = id;
        this.subjectName = subjectName;
        this.isActive = isActive;
    }

    public SubjectResponseDto(Long id, String subjectName, Boolean isActive, Long classSectionSubjectId) {
        this.id = id;
        this.subjectId = id;
        this.subjectName = subjectName;
        this.isActive = isActive;
        this.classSectionSubjectId = classSectionSubjectId;
    }

    public SubjectResponseDto(Long id, Long subjectId, String subjectName, Boolean isActive, Long classSectionSubjectId,
                              Long teacherId, String teacherName, Long classId, String className,
                              Long classSectionId, String sectionName) {
        this(id, subjectId, subjectName, isActive, classSectionSubjectId, teacherId, null, teacherName, classId, className, classSectionId, sectionName);
    }

    public SubjectResponseDto(Long id, Long subjectId, String subjectName, Boolean isActive, Long classSectionSubjectId,
                              Long teacherId, Long userId, String teacherName, Long classId, String className,
                              Long classSectionId, String sectionName) {
        this.id = id;
        this.subjectId = subjectId;
        this.subjectName = subjectName;
        this.isActive = isActive;
        this.classSectionSubjectId = classSectionSubjectId;
        this.teacherId = teacherId;
        this.userId = userId;
        this.teacherUserId = userId;
        this.teacherName = teacherName;
        this.classId = classId;
        this.className = className;
        this.classSectionId = classSectionId;
        this.sectionName = sectionName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Long getClassSectionSubjectId() { return classSectionSubjectId; }
    public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getTeacherUserId() { return teacherUserId; }
    public void setTeacherUserId(Long teacherUserId) { this.teacherUserId = teacherUserId; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public Long getClassSectionId() { return classSectionId; }
    public void setClassSectionId(Long classSectionId) { this.classSectionId = classSectionId; }

    public String getSectionName() { return sectionName; }
    public void setSectionName(String sectionName) { this.sectionName = sectionName; }
}
