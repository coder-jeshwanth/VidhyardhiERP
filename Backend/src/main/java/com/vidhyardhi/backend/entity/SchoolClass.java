package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "school_class")
public class SchoolClass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "academic_year_id")
    private AcademicYear academicYear;

    private String name;

    @Column(name = "is_active")
    private Boolean isActive;

    @Column(name = "is_same")
    private Boolean isSame;

    @Column(name = "has_sections")
    private Boolean hasSections;

    @ManyToOne
    @JoinColumn(name = "class_teacher_id")
    private Teacher classTeacher;

    public SchoolClass() {}

    public SchoolClass(AcademicYear academicYear, String name, Boolean isActive, Boolean isSame) {
        this.academicYear = academicYear;
        this.name = name;
        this.isActive = isActive;
        this.isSame = isSame;
        this.hasSections = true;
    }

    public SchoolClass(AcademicYear academicYear, String name, Boolean isActive, Boolean isSame, Boolean hasSections) {
        this.academicYear = academicYear;
        this.name = name;
        this.isActive = isActive;
        this.isSame = isSame;
        this.hasSections = hasSections;
    }

    public SchoolClass(AcademicYear academicYear, String name, Boolean isActive, Boolean isSame, Boolean hasSections, Teacher classTeacher) {
        this.academicYear = academicYear;
        this.name = name;
        this.isActive = isActive;
        this.isSame = isSame;
        this.hasSections = hasSections;
        this.classTeacher = classTeacher;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AcademicYear getAcademicYear() { return academicYear; }
    public void setAcademicYear(AcademicYear academicYear) { this.academicYear = academicYear; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Boolean getIsSame() { return isSame; }
    public void setIsSame(Boolean isSame) { this.isSame = isSame; }

    public Boolean getHasSections() { return hasSections; }
    public void setHasSections(Boolean hasSections) { this.hasSections = hasSections; }

    public Teacher getClassTeacher() { return classTeacher; }
    public void setClassTeacher(Teacher classTeacher) { this.classTeacher = classTeacher; }
}
