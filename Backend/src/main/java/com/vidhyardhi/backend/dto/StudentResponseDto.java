package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.vidhyardhi.backend.enums.Gender;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class StudentResponseDto {

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("user_id")
    private Long userId;

    @JsonProperty("first_name")
    private String firstName;

    @JsonProperty("last_name")
    private String lastName;

    private Gender gender;

    @JsonProperty("date_of_birth")
    private LocalDate dateOfBirth;

    @JsonProperty("id_no")
    private String idNo;

    @JsonProperty("academic_year_id")
    private Object academicYearId;

    @JsonProperty("academic_year_from")
    private LocalDateTime academicYearFrom;

    @JsonProperty("academic_year_to")
    private LocalDateTime academicYearTo;

    @JsonProperty("school_class_id")
    private Long schoolClassId;

    @JsonProperty("class_section_id")
    private Long classSectionId;

    @JsonProperty("is_active")
    private Boolean isActive;

    private List<ParentResponseDto> parents;

    public StudentResponseDto() {}

    public StudentResponseDto(Long studentId, Long userId, String firstName, String lastName, Gender gender, LocalDate dateOfBirth,
                              String idNo, Long academicYearId, LocalDateTime academicYearFrom, LocalDateTime academicYearTo,
                              Long schoolClassId, Long classSectionId, Boolean isActive, List<ParentResponseDto> parents) {
        this.studentId = studentId;
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
        this.idNo = idNo;
        this.academicYearId = academicYearId;
        this.academicYearFrom = academicYearFrom;
        this.academicYearTo = academicYearTo;
        this.schoolClassId = schoolClassId;
        this.classSectionId = classSectionId;
        this.isActive = isActive;
        this.parents = parents;
    }

    public StudentResponseDto(Long userId, String firstName, String lastName, Gender gender, LocalDate dateOfBirth,
                              String idNo, Long academicYearId, Long schoolClassId, Long classSectionId,
                              Boolean isActive, List<ParentResponseDto> parents) {
        this(null, userId, firstName, lastName, gender, dateOfBirth, idNo, academicYearId, null, null, schoolClassId, classSectionId, isActive, parents);
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public String getIdNo() { return idNo; }
    public void setIdNo(String idNo) { this.idNo = idNo; }

    public Object getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Object academicYearId) { this.academicYearId = academicYearId; }

    public LocalDateTime getAcademicYearFrom() { return academicYearFrom; }
    public void setAcademicYearFrom(LocalDateTime academicYearFrom) { this.academicYearFrom = academicYearFrom; }

    public LocalDateTime getAcademicYearTo() { return academicYearTo; }
    public void setAcademicYearTo(LocalDateTime academicYearTo) { this.academicYearTo = academicYearTo; }

    public Long getSchoolClassId() { return schoolClassId; }
    public void setSchoolClassId(Long schoolClassId) { this.schoolClassId = schoolClassId; }

    public Long getClassSectionId() { return classSectionId; }
    public void setClassSectionId(Long classSectionId) { this.classSectionId = classSectionId; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public List<ParentResponseDto> getParents() { return parents; }
    public void setParents(List<ParentResponseDto> parents) { this.parents = parents; }
}
