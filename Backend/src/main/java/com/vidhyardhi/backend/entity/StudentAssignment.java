package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_assignments")
public class StudentAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "assignment_id", nullable = false)
    private Assignment assignment;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "status", nullable = false)
    private String status = "Pending"; // "Pending", "Submitted"

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "remarks")
    private String remarks;

    public StudentAssignment() {}

    public StudentAssignment(Assignment assignment, Student student, String status) {
        this.assignment = assignment;
        this.student = student;
        this.status = status;
        this.submittedAt = null;
    }

    public StudentAssignment(Assignment assignment, Student student, String status, LocalDateTime submittedAt, String remarks) {
        this.assignment = assignment;
        this.student = student;
        this.status = status;
        this.submittedAt = submittedAt;
        this.remarks = remarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Assignment getAssignment() { return assignment; }
    public void setAssignment(Assignment assignment) { this.assignment = assignment; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
