package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class TimetableDayCellDto {
    @JsonProperty("class_name")
    private String className;

    @JsonProperty("subject_name")
    private String subjectName;

    @JsonProperty("teacher_name")
    private String teacherName;

    @JsonProperty("is_class_teacher_role")
    private boolean isClassTeacherRole;

    @JsonProperty("is_break")
    private boolean isBreak;

    private String label;

    public TimetableDayCellDto() {}

    public TimetableDayCellDto(String className, String subjectName, String teacherName, boolean isClassTeacherRole) {
        this.className = className;
        this.subjectName = subjectName;
        this.teacherName = teacherName;
        this.isClassTeacherRole = isClassTeacherRole;
        this.isBreak = false;
    }

    public TimetableDayCellDto(boolean isBreak, String label) {
        this.isBreak = isBreak;
        this.label = label;
    }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

    public boolean getIsClassTeacherRole() { return isClassTeacherRole; }
    public void setIsClassTeacherRole(boolean isClassTeacherRole) { this.isClassTeacherRole = isClassTeacherRole; }

    public boolean getIsBreak() { return isBreak; }
    public void setIsBreak(boolean isBreak) { this.isBreak = isBreak; }

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
}
