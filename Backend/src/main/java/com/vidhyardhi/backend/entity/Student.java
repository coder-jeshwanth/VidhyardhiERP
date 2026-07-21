package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "student")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "parent_id")
    private Parent parent;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "school_class_id")
    private SchoolClass schoolClass;

    @ManyToOne
    @JoinColumn(name = "class_section_id")
    private ClassSection classSection;

    @Column(name = "roll_no")
    private String rollNo;

    public Student() {}

    public Student(Parent parent, User user, SchoolClass schoolClass, ClassSection classSection, String rollNo) {
        this.parent = parent;
        this.user = user;
        this.schoolClass = schoolClass;
        this.classSection = classSection;
        this.rollNo = rollNo;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Parent getParent() { return parent; }
    public void setParent(Parent parent) { this.parent = parent; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public ClassSection getClassSection() { return classSection; }
    public void setClassSection(ClassSection classSection) { this.classSection = classSection; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }
}
