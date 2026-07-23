package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ParentResponseDto {

    private String relation;

    private String name;

    @JsonProperty("phone_number")
    private String phoneNumber;

    private String email;

    public ParentResponseDto() {}

    public ParentResponseDto(String relation, String name, String phoneNumber, String email) {
        this.relation = relation;
        this.name = name;
        this.phoneNumber = phoneNumber;
        this.email = email;
    }

    public String getRelation() { return relation; }
    public void setRelation(String relation) { this.relation = relation; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
