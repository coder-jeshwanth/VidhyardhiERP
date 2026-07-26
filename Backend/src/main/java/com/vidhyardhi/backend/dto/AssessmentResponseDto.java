package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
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

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class SubjectResponse {
        @JsonProperty("class_section_subject_id")
        private Long classSectionSubjectId;

        @JsonProperty("subject_id")
        private Long subjectId;

        @JsonProperty("subject_name")
        private String subjectName;

        @JsonProperty("teacher_id")
        private Long teacherId;

        @JsonProperty("teacher_name")
        private String teacherName;

        @JsonProperty("from_date")
        private LocalDate fromDate;

        @JsonProperty("to_date")
        private LocalDate toDate;

        public SubjectResponse() {}

        public Long getClassSectionSubjectId() { return classSectionSubjectId; }
        public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

        public Long getSubjectId() { return subjectId; }
        public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public Long getTeacherId() { return teacherId; }
        public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

        public LocalDate getFromDate() { return fromDate; }
        public void setFromDate(LocalDate fromDate) { this.fromDate = fromDate; }

        /** Convenience: set from_date from epoch ms (from_timestamp stored in DB) */
        public void setFromDateFromEpochMs(Long epochMs) {
            if (epochMs != null) {
                this.fromDate = Instant.ofEpochMilli(epochMs).atZone(ZoneOffset.UTC).toLocalDate();
            }
        }

        public LocalDate getToDate() { return toDate; }
        public void setToDate(LocalDate toDate) { this.toDate = toDate; }

        /** Convenience: set to_date from epoch ms (to_timestamp stored in DB) */
        public void setToDateFromEpochMs(Long epochMs) {
            if (epochMs != null) {
                this.toDate = Instant.ofEpochMilli(epochMs).atZone(ZoneOffset.UTC).toLocalDate();
            }
        }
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
