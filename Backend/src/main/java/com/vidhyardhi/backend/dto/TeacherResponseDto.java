package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.vidhyardhi.backend.enums.Gender;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class TeacherResponseDto {

    @JsonProperty("user_id")
    private Long userId;

    @JsonProperty("teacher_id")
    private Long teacherId;

    @JsonProperty("first_name")
    private String firstName;

    @JsonProperty("last_name")
    private String lastName;

    @JsonProperty("gender")
    private Gender gender;

    @JsonProperty("date_of_birth")
    private LocalDate dateOfBirth;

    @JsonProperty("phone_number")
    private String phoneNumber;

    @JsonProperty("email")
    private String email;

    @JsonProperty("id_no")
    private String idNo;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("academic_year_from")
    private LocalDateTime academicYearFrom;

    @JsonProperty("academic_year_to")
    private LocalDateTime academicYearTo;

    @JsonProperty("class_section_subject_id")
    private List<Long> classSectionSubjectId;

    @JsonProperty("school_class")
    private List<TeacherSubjectMappingDto> schoolClass;

    @JsonProperty("is_active")
    private Boolean isActive;

    public TeacherResponseDto() {}

    public TeacherResponseDto(Long userId, String firstName, String lastName, Gender gender, LocalDate dateOfBirth, 
                              String phoneNumber, String email, String idNo, Long academicYearId, 
                              List<Long> classSectionSubjectId, Boolean isActive) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.idNo = idNo;
        this.academicYearId = academicYearId;
        this.classSectionSubjectId = classSectionSubjectId;
        this.isActive = isActive;
    }

    public TeacherResponseDto(Long userId, Long teacherId, String firstName, String lastName, Gender gender, LocalDate dateOfBirth, 
                              String phoneNumber, String email, String idNo, Long academicYearId, LocalDateTime academicYearFrom, LocalDateTime academicYearTo,
                              List<TeacherSubjectMappingDto> schoolClass, Boolean isActive) {
        this.userId = userId;
        this.teacherId = teacherId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.idNo = idNo;
        this.academicYearId = academicYearId;
        this.academicYearFrom = academicYearFrom;
        this.academicYearTo = academicYearTo;
        this.schoolClass = schoolClass;
        this.isActive = isActive;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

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

    public String getIdNo() { return idNo; }
    public void setIdNo(String idNo) { this.idNo = idNo; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public LocalDateTime getAcademicYearFrom() { return academicYearFrom; }
    public void setAcademicYearFrom(LocalDateTime academicYearFrom) { this.academicYearFrom = academicYearFrom; }

    public LocalDateTime getAcademicYearTo() { return academicYearTo; }
    public void setAcademicYearTo(LocalDateTime academicYearTo) { this.academicYearTo = academicYearTo; }

    public List<Long> getClassSectionSubjectId() { return classSectionSubjectId; }
    public void setClassSectionSubjectId(List<Long> classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

    public List<TeacherSubjectMappingDto> getSchoolClass() { return schoolClass; }
    public void setSchoolClass(List<TeacherSubjectMappingDto> schoolClass) { this.schoolClass = schoolClass; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
