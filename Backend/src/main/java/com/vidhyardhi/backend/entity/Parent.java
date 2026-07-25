package com.vidhyardhi.backend.entity;

import com.vidhyardhi.backend.enums.ParentType;
import jakarta.persistence.*;

@Entity
@Table(name = "parent")
public class Parent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(name = "parent_type", length = 50)
    private ParentType parentType;

    @Column(name = "parent_name")
    private String parentName;

    private String email;

    @Column(name = "phone_number")
    private String phoneNumber;

    public Parent() {}

    public Parent(ParentType parentType, String parentName, String email, String phoneNumber) {
        this.parentType = parentType;
        this.parentName = parentName;
        this.email = email;
        this.phoneNumber = phoneNumber;
    }

    public Parent(Student student, ParentType parentType, String parentName, String email, String phoneNumber) {
        this.student = student;
        this.parentType = parentType;
        this.parentName = parentName;
        this.email = email;
        this.phoneNumber = phoneNumber;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public ParentType getParentType() { return parentType; }
    public void setParentType(ParentType parentType) { this.parentType = parentType; }

    public String getParentName() { return parentName; }
    public void setParentName(String parentName) { this.parentName = parentName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
}
