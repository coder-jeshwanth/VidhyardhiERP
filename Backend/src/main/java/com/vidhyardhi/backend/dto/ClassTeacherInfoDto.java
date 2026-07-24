package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ClassTeacherInfoDto {

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("class_name")
    private String className;

    public ClassTeacherInfoDto() {}

    public ClassTeacherInfoDto(Long classId, String className) {
        this.classId = classId;
        this.className = className;
    }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }
}
