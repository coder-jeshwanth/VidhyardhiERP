package com.vidhyardhi.backend.dto;

public class TeacherConsoleSubjectTeacherDto {
    private Long teacherId;
    private Long userId;
    private String teacherName;
    private String idNo;
    private Long classSectionSubjectId;
    private Long teacherSubjectMappingId;

    public TeacherConsoleSubjectTeacherDto() {}

    public TeacherConsoleSubjectTeacherDto(Long teacherId, Long userId, String teacherName, String idNo, Long classSectionSubjectId, Long teacherSubjectMappingId) {
        this.teacherId = teacherId;
        this.userId = userId;
        this.teacherName = teacherName;
        this.idNo = idNo;
        this.classSectionSubjectId = classSectionSubjectId;
        this.teacherSubjectMappingId = teacherSubjectMappingId;
    }

    public Long getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(Long teacherId) {
        this.teacherId = teacherId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getTeacherName() {
        return teacherName;
    }

    public void setTeacherName(String teacherName) {
        this.teacherName = teacherName;
    }

    public String getIdNo() {
        return idNo;
    }

    public void setIdNo(String idNo) {
        this.idNo = idNo;
    }

    public Long getClassSectionSubjectId() {
        return classSectionSubjectId;
    }

    public void setClassSectionSubjectId(Long classSectionSubjectId) {
        this.classSectionSubjectId = classSectionSubjectId;
    }

    public Long getTeacherSubjectMappingId() {
        return teacherSubjectMappingId;
    }

    public void setTeacherSubjectMappingId(Long teacherSubjectMappingId) {
        this.teacherSubjectMappingId = teacherSubjectMappingId;
    }
}
