package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TeacherConsoleMarksResponseDto {
    @JsonProperty("total_students")
    private int totalStudents;

    @JsonProperty("evaluated_students")
    private String evaluatedStudents;

    @JsonProperty("class_average_score")
    private String classAverageScore;

    @JsonProperty("max_marks")
    private Integer maxMarks;

    @JsonProperty("is_editable")
    private boolean isEditable;

    private List<StudentMarkRowDto> students;
    private List<GradeResponseDto> grades;

    public TeacherConsoleMarksResponseDto() {}

    public TeacherConsoleMarksResponseDto(int totalStudents, String evaluatedStudents, String classAverageScore, Integer maxMarks, boolean isEditable, List<StudentMarkRowDto> students) {
        this.totalStudents = totalStudents;
        this.evaluatedStudents = evaluatedStudents;
        this.classAverageScore = classAverageScore;
        this.maxMarks = maxMarks;
        this.isEditable = isEditable;
        this.students = students;
    }

    public TeacherConsoleMarksResponseDto(int totalStudents, String evaluatedStudents, String classAverageScore, Integer maxMarks, boolean isEditable, List<StudentMarkRowDto> students, List<GradeResponseDto> grades) {
        this.totalStudents = totalStudents;
        this.evaluatedStudents = evaluatedStudents;
        this.classAverageScore = classAverageScore;
        this.maxMarks = maxMarks;
        this.isEditable = isEditable;
        this.students = students;
        this.grades = grades;
    }

    public int getTotalStudents() { return totalStudents; }
    public void setTotalStudents(int totalStudents) { this.totalStudents = totalStudents; }

    public String getEvaluatedStudents() { return evaluatedStudents; }
    public void setEvaluatedStudents(String evaluatedStudents) { this.evaluatedStudents = evaluatedStudents; }

    public String getClassAverageScore() { return classAverageScore; }
    public void setClassAverageScore(String classAverageScore) { this.classAverageScore = classAverageScore; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

    public boolean getIsEditable() { return isEditable; }
    public void setIsEditable(boolean isEditable) { this.isEditable = isEditable; }

    public List<StudentMarkRowDto> getStudents() { return students; }
    public void setStudents(List<StudentMarkRowDto> students) { this.students = students; }

    public List<GradeResponseDto> getGrades() { return grades; }
    public void setGrades(List<GradeResponseDto> grades) { this.grades = grades; }
}
