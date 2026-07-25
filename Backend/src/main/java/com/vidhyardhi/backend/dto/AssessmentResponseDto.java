package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import java.util.List;

public class AssessmentResponseDto {

    @JsonProperty("assessment_id")
    private Long assessmentId;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("assessment_name")
    private String assessmentName;

    @JsonProperty("max_marks")
    private Integer maxMarks;

    @JsonProperty("start_date")
    private LocalDate startDate;

    @JsonProperty("end_date")
    private LocalDate endDate;

    @JsonProperty("classes")
    private List<ClassResponse> classes;

    @JsonProperty("grades")
    private List<GradeResponse> grades;

    public AssessmentResponseDto() {}

    public static class ClassResponse {
        @JsonProperty("class_id")
        private Long classId;

        @JsonProperty("subjects")
        private List<SubjectResponse> subjects;

        public ClassResponse() {}

        public Long getClassId() { return classId; }
        public void setClassId(Long classId) { this.classId = classId; }

        public List<SubjectResponse> getSubjects() { return subjects; }
        public void setSubjects(List<SubjectResponse> subjects) { this.subjects = subjects; }
    }

    public static class SubjectResponse {
        @JsonProperty("subject_id")
        private Long subjectId;

        @JsonProperty("from_timestamp")
        private Long fromTimestamp;

        @JsonProperty("to_timestamp")
        private Long toTimestamp;

        public SubjectResponse() {}

        public Long getSubjectId() { return subjectId; }
        public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

        public Long getFromTimestamp() { return fromTimestamp; }
        public void setFromTimestamp(Long fromTimestamp) { this.fromTimestamp = fromTimestamp; }

        public Long getToTimestamp() { return toTimestamp; }
        public void setToTimestamp(Long toTimestamp) { this.toTimestamp = toTimestamp; }
    }

    public static class GradeResponse {
        @JsonProperty("grade_name")
        private String gradeName;

        @JsonProperty("from_num")
        private Integer fromNum;

        @JsonProperty("to_num")
        private Integer toNum;

        @JsonProperty("grade_description")
        private String gradeDescription;

        public GradeResponse() {}

        public String getGradeName() { return gradeName; }
        public void setGradeName(String gradeName) { this.gradeName = gradeName; }

        public Integer getFromNum() { return fromNum; }
        public void setFromNum(Integer fromNum) { this.fromNum = fromNum; }

        public Integer getToNum() { return toNum; }
        public void setToNum(Integer toNum) { this.toNum = toNum; }

        public String getGradeDescription() { return gradeDescription; }
        public void setGradeDescription(String gradeDescription) { this.gradeDescription = gradeDescription; }
    }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public String getAssessmentName() { return assessmentName; }
    public void setAssessmentName(String assessmentName) { this.assessmentName = assessmentName; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public List<ClassResponse> getClasses() { return classes; }
    public void setClasses(List<ClassResponse> classes) { this.classes = classes; }

    public List<GradeResponse> getGrades() { return grades; }
    public void setGrades(List<GradeResponse> grades) { this.grades = grades; }
}
