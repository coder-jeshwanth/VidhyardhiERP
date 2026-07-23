package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "student")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "academic_year_id")
    private AcademicYear academicYear;

    @ManyToOne
    @JoinColumn(name = "school_class_id")
    private SchoolClass schoolClass;

    @ManyToOne
    @JoinColumn(name = "class_section_id")
    private ClassSection classSection;

    @Column(name = "roll_no")
    private String rollNo;

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Parent> parents = new ArrayList<>();

    public Student() {}

    public Student(User user, AcademicYear academicYear, SchoolClass schoolClass, ClassSection classSection, String rollNo) {
        this.user = user;
        this.academicYear = academicYear;
        this.schoolClass = schoolClass;
        this.classSection = classSection;
        this.rollNo = rollNo;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public AcademicYear getAcademicYear() { return academicYear; }
    public void setAcademicYear(AcademicYear academicYear) { this.academicYear = academicYear; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public ClassSection getClassSection() { return classSection; }
    public void setClassSection(ClassSection classSection) { this.classSection = classSection; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public List<Parent> getParents() { return parents; }
    public void setParents(List<Parent> parents) { this.parents = parents; }

    public void addParent(Parent parent) {
        parents.add(parent);
        parent.setStudent(this);
    }

    public void removeParent(Parent parent) {
        parents.remove(parent);
        parent.setStudent(null);
    }
}
