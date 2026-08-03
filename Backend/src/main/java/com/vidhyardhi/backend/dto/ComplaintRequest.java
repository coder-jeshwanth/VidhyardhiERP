package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ComplaintRequest {

    @NotBlank(message = "Category is required")
    private String category;

    @NotBlank(message = "Subject is required")
    @Size(max = 500, message = "Subject cannot exceed 500 characters")
    private String subject;

    @NotBlank(message = "Detailed explanation is required")
    @Size(max = 2000, message = "Detailed explanation cannot exceed 2000 characters")
    private String description;

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("image1_url")
    private String image1Url;

    @JsonProperty("image2_url")
    private String image2Url;

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public void setStudent_id(Long student_id) { this.studentId = student_id; }

    public String getImage1Url() { return image1Url; }
    public void setImage1Url(String image1Url) { this.image1Url = image1Url; }
    public void setImage1_url(String image1_url) { this.image1Url = image1_url; }

    public String getImage2Url() { return image2Url; }
    public void setImage2Url(String image2Url) { this.image2Url = image2Url; }
    public void setImage2_url(String image2_url) { this.image2Url = image2_url; }
}
