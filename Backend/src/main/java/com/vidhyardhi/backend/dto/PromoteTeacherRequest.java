package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class PromoteTeacherRequest {

    @JsonProperty("from_academic_year_id")
    private Long fromAcademicYearId;

    @JsonProperty("to_academic_year_id")
    private Long toAcademicYearId;

    @JsonProperty("teacher_id")
    private Long teacherId;

    @JsonProperty("teacher_ids")
    private List<Long> teacherIds;

    public PromoteTeacherRequest() {}

    public PromoteTeacherRequest(Long fromAcademicYearId, Long toAcademicYearId, Long teacherId, List<Long> teacherIds) {
        this.fromAcademicYearId = fromAcademicYearId;
        this.toAcademicYearId = toAcademicYearId;
        this.teacherId = teacherId;
        this.teacherIds = teacherIds;
    }

    public Long getFromAcademicYearId() { return fromAcademicYearId; }
    public void setFromAcademicYearId(Long fromAcademicYearId) { this.fromAcademicYearId = fromAcademicYearId; }

    public Long getToAcademicYearId() { return toAcademicYearId; }
    public void setToAcademicYearId(Long toAcademicYearId) { this.toAcademicYearId = toAcademicYearId; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public List<Long> getTeacherIds() { return teacherIds; }
    public void setTeacherIds(List<Long> teacherIds) { this.teacherIds = teacherIds; }
}
