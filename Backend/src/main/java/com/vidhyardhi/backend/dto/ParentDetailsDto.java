package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ParentDetailsDto {

    @JsonProperty("is_both")
    private Boolean isBoth;

    private ParentInfo father;

    private ParentInfo mother;

    public ParentDetailsDto() {}

    public ParentDetailsDto(Boolean isBoth, ParentInfo father, ParentInfo mother) {
        this.isBoth = isBoth;
        this.father = father;
        this.mother = mother;
    }

    public Boolean getIsBoth() { return isBoth; }
    public void setIsBoth(Boolean isBoth) { this.isBoth = isBoth; }

    public ParentInfo getFather() { return father; }
    public void setFather(ParentInfo father) { this.father = father; }

    public ParentInfo getMother() { return mother; }
    public void setMother(ParentInfo mother) { this.mother = mother; }
}
