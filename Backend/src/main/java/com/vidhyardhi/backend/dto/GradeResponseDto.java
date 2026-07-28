package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class GradeResponseDto {
    private Long id;

    @JsonProperty("grade_name")
    private String gradeName;

    @JsonProperty("from_num")
    private Integer fromNum;

    @JsonProperty("to_num")
    private Integer toNum;

    @JsonProperty("grade_description")
    private String gradeDescription;

    public GradeResponseDto() {}

    public GradeResponseDto(Long id, String gradeName, Integer fromNum, Integer toNum, String gradeDescription) {
        this.id = id;
        this.gradeName = gradeName;
        this.fromNum = fromNum;
        this.toNum = toNum;
        this.gradeDescription = gradeDescription;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getGradeName() { return gradeName; }
    public void setGradeName(String gradeName) { this.gradeName = gradeName; }

    public Integer getFromNum() { return fromNum; }
    public void setFromNum(Integer fromNum) { this.fromNum = fromNum; }

    public Integer getToNum() { return toNum; }
    public void setToNum(Integer toNum) { this.toNum = toNum; }

    public String getGradeDescription() { return gradeDescription; }
    public void setGradeDescription(String gradeDescription) { this.gradeDescription = gradeDescription; }
}
