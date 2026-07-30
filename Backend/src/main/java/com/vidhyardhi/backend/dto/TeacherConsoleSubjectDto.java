package com.vidhyardhi.backend.dto;

import java.util.List;

public class TeacherConsoleSubjectDto {
    private Long subjectId;
    private String subjectName;
    private List<TeacherConsoleSubjectTeacherDto> assignedTeachers;

    public TeacherConsoleSubjectDto() {}

    public TeacherConsoleSubjectDto(Long subjectId, String subjectName, List<TeacherConsoleSubjectTeacherDto> assignedTeachers) {
        this.subjectId = subjectId;
        this.subjectName = subjectName;
        this.assignedTeachers = assignedTeachers;
    }

    public Long getSubjectId() {
        return subjectId;
    }

    public void setSubjectId(Long subjectId) {
        this.subjectId = subjectId;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public List<TeacherConsoleSubjectTeacherDto> getAssignedTeachers() {
        return assignedTeachers;
    }

    public void setAssignedTeachers(List<TeacherConsoleSubjectTeacherDto> assignedTeachers) {
        this.assignedTeachers = assignedTeachers;
    }
}
