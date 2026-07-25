package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import java.util.List;

public class AssessmentRequest {

    @JsonProperty("assessment_id") // for Upd of Assessment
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

    @JsonProperty("school_class_id")
    private List<Long> schoolClassId;

    @JsonProperty("classes")
    private List<ClassMappingRequest> classes;

    @JsonProperty("grades")
    private List<GradeRequest> grades;

    public AssessmentRequest() {}

    public static class ClassMappingRequest {
        @JsonProperty("class_id")
        private Long classId;

        @JsonProperty("subjects")
        private List<TimetableSubjectRequest> subjects;

        public ClassMappingRequest() {}

        public Long getClassId() { return classId; }
        public void setClassId(Long classId) { this.classId = classId; }

        public List<TimetableSubjectRequest> getSubjects() { return subjects; }
        public void setSubjects(List<TimetableSubjectRequest> subjects) { this.subjects = subjects; }
    }

    public static class TimetableSubjectRequest {
        @JsonProperty("class_section_subject_id")
        private Long classSectionSubjectId;

        @JsonProperty("from_timestamp")
        private Long fromTimestamp;

        @JsonProperty("to_timestamp")
        private Long toTimestamp;

        public TimetableSubjectRequest() {}

        public Long getClassSectionSubjectId() { return classSectionSubjectId; }
        public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

        public Long getFromTimestamp() { return fromTimestamp; }
        public void setFromTimestamp(Long fromTimestamp) { this.fromTimestamp = fromTimestamp; }

        public Long getToTimestamp() { return toTimestamp; }
        public void setToTimestamp(Long toTimestamp) { this.toTimestamp = toTimestamp; }
    }

    public static class GradeRequest {
        @JsonProperty("grade_name")
        private String gradeName;

        @JsonProperty("from_num")
        private Integer fromNum;

        @JsonProperty("to_num")
        private Integer toNum;

        @JsonProperty("grade_description")
        private String gradeDescription;

        public GradeRequest() {}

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

    public List<Long> getSchoolClassId() { return schoolClassId; }
    public void setSchoolClassId(List<Long> schoolClassId) { this.schoolClassId = schoolClassId; }

    public List<ClassMappingRequest> getClasses() { return classes; }
    public void setClasses(List<ClassMappingRequest> classes) { this.classes = classes; }

    public List<GradeRequest> getGrades() { return grades; }
    public void setGrades(List<GradeRequest> grades) { this.grades = grades; }
}
