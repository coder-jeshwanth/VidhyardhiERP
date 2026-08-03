package com.vidhyardhi.backend.dto;

import org.springframework.web.multipart.MultipartFile;

public class ComplaintMultipartRequest {

    private String category;
    private String subject;
    private String description;
    private Long studentId;

    private MultipartFile image1;
    private MultipartFile image2;

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public void setStudent_id(Long student_id) { this.studentId = student_id; }

    public MultipartFile getImage1() { return image1; }
    public void setImage1(MultipartFile image1) { this.image1 = image1; }

    public MultipartFile getImage2() { return image2; }
    public void setImage2(MultipartFile image2) { this.image2 = image2; }
}
