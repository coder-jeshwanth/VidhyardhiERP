package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.vidhyardhi.backend.enums.Gender;
import java.time.LocalDate;

public class AdminResponseDto {
    @JsonProperty("user_id")
    private Long userId;

    @JsonProperty("id_no")
    private String idNo;

    @JsonProperty("first_name")
    private String firstName;

    @JsonProperty("last_name")
    private String lastName;

    private Gender gender;

    @JsonProperty("date_of_birth")
    private LocalDate dateOfBirth;

    @JsonProperty("phone_number")
    private String phoneNumber;

    private String email;

    @JsonProperty("is_active")
    private Boolean isActive;

    public AdminResponseDto() {}

    public AdminResponseDto(Long userId, String firstName, String lastName, Gender gender, LocalDate dateOfBirth, String phoneNumber, String email, Boolean isActive, String idNo) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.isActive = isActive;
        this.idNo = idNo;
    }

    public AdminResponseDto(Long userId, String firstName, String lastName, Gender gender, LocalDate dateOfBirth, String phoneNumber, String email, Boolean isActive) {
        this(userId, firstName, lastName, gender, dateOfBirth, phoneNumber, email, isActive, null);
    }

    public AdminResponseDto(Long userId, String firstName, String lastName, Gender gender, LocalDate dateOfBirth, String phoneNumber, String email) {
        this(userId, firstName, lastName, gender, dateOfBirth, phoneNumber, email, true, null);
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getIdNo() { return idNo; }
    public void setIdNo(String idNo) { this.idNo = idNo; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
