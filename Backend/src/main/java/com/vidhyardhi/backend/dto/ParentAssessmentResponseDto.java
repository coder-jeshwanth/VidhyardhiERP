package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class ParentAssessmentResponseDto {

    @JsonProperty("id")
    private String id;

    @JsonProperty("name")
    private String name;

    @JsonProperty("type")
    private String type;

    @JsonProperty("date")
    private String date;

    @JsonProperty("isRecent")
    private boolean isRecent;

    @JsonProperty("totalMarks")
    private double totalMarks;

    @JsonProperty("totalObtained")
    private double totalObtained;

    @JsonProperty("percentage")
    private double percentage;

    @JsonProperty("subjects")
    private List<SubjectMarksDto> subjects;

    public ParentAssessmentResponseDto() {}

    public ParentAssessmentResponseDto(String id, String name, String type, String date, boolean isRecent, double totalMarks, double totalObtained, double percentage, List<SubjectMarksDto> subjects) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.date = date;
        this.isRecent = isRecent;
        this.totalMarks = totalMarks;
        this.totalObtained = totalObtained;
        this.percentage = percentage;
        this.subjects = subjects;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public boolean isRecent() { return isRecent; }
    public void setRecent(boolean recent) { isRecent = recent; }

    public double getTotalMarks() { return totalMarks; }
    public void setTotalMarks(double totalMarks) { this.totalMarks = totalMarks; }

    public double getTotalObtained() { return totalObtained; }
    public void setTotalObtained(double totalObtained) { this.totalObtained = totalObtained; }

    public double getPercentage() { return percentage; }
    public void setPercentage(double percentage) { this.percentage = percentage; }

    public List<SubjectMarksDto> getSubjects() { return subjects; }
    public void setSubjects(List<SubjectMarksDto> subjects) { this.subjects = subjects; }

    public static class SubjectMarksDto {
        @JsonProperty("name")
        private String name;

        @JsonProperty("marks")
        private double marks;

        @JsonProperty("total")
        private double total;

        @JsonProperty("grade")
        private String grade;

        @JsonProperty("percentage")
        private double percentage;

        public SubjectMarksDto() {}

        public SubjectMarksDto(String name, double marks, double total, String grade, double percentage) {
            this.name = name;
            this.marks = marks;
            this.total = total;
            this.grade = grade;
            this.percentage = percentage;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public double getMarks() { return marks; }
        public void setMarks(double marks) { this.marks = marks; }

        public double getTotal() { return total; }
        public void setTotal(double total) { this.total = total; }

        public String getGrade() { return grade; }
        public void setGrade(String grade) { this.grade = grade; }

        public double getPercentage() { return percentage; }
        public void setPercentage(double percentage) { this.percentage = percentage; }
    }
}
