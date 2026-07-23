package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class SectionDetailDto {

    @JsonProperty("section_name")
    private String sectionName;

    @JsonProperty("teacher_id")
    private Long teacherId;

    @JsonProperty("subjects")
    private List<Object> subjects;

    @JsonProperty("subject_ids")
    private List<Long> subjectIds;

    @JsonProperty("subject_details")
    private List<SubjectDetailDto> subjectDetails;

    public SectionDetailDto() {}

    public SectionDetailDto(String sectionName, List<Object> subjects) {
        this.sectionName = sectionName;
        this.subjects = subjects;
    }

    public SectionDetailDto(String sectionName, Long teacherId, List<Object> subjects, List<SubjectDetailDto> subjectDetails) {
        this.sectionName = sectionName;
        this.teacherId = teacherId;
        this.subjects = subjects;
        this.subjectDetails = subjectDetails;
    }

    public String getSectionName() { return sectionName; }
    public void setSectionName(String sectionName) { this.sectionName = sectionName; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public List<Object> getSubjects() { return subjects; }
    public void setSubjects(List<Object> subjects) { this.subjects = subjects; }

    public List<Long> getSubjectIds() { return subjectIds; }
    public void setSubjectIds(List<Long> subjectIds) { this.subjectIds = subjectIds; }

    public List<SubjectDetailDto> getSubjectDetails() { return subjectDetails; }
    public void setSubjectDetails(List<SubjectDetailDto> subjectDetails) { this.subjectDetails = subjectDetails; }
}
