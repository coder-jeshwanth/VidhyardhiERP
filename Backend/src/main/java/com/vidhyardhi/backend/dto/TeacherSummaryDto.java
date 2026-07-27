package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class TeacherSummaryDto {

    @JsonProperty("teacher_id")
    private Long teacherId;

    @JsonProperty("user_id")
    private Long userId;

    @JsonProperty("teacher_name")
    private String teacherName;

    @JsonProperty("academic_year_id")
    private Long academicYearId;

    @JsonProperty("academic_year_from")
    private LocalDateTime academicYearFrom;

    @JsonProperty("academic_year_to")
    private LocalDateTime academicYearTo;

    @JsonProperty("email")
    private String email;

    @JsonProperty("phone_number")
    private String phoneNumber;

    public TeacherSummaryDto() {}

    public TeacherSummaryDto(Long teacherId, Long userId, String teacherName, Long academicYearId, LocalDateTime academicYearFrom, LocalDateTime academicYearTo, String email, String phoneNumber) {
        this.teacherId = teacherId;
        this.userId = userId;
        this.teacherName = teacherName;
        this.academicYearId = academicYearId;
        this.academicYearFrom = academicYearFrom;
        this.academicYearTo = academicYearTo;
        this.email = email;
        this.phoneNumber = phoneNumber;
    }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

    public Long getAcademicYearId() { return academicYearId; }
    public void setAcademicYearId(Long academicYearId) { this.academicYearId = academicYearId; }

    public LocalDateTime getAcademicYearFrom() { return academicYearFrom; }
    public void setAcademicYearFrom(LocalDateTime academicYearFrom) { this.academicYearFrom = academicYearFrom; }

    public LocalDateTime getAcademicYearTo() { return academicYearTo; }
    public void setAcademicYearTo(LocalDateTime academicYearTo) { this.academicYearTo = academicYearTo; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
}
