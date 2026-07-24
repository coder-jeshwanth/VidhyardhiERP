package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "class_sections")
public class ClassSection { // we are not using

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "academic_year_id")
    private AcademicYear academicYear;

    @ManyToOne
    @JoinColumn(name = "class_id")
    private SchoolClass schoolClass;

    @Column(name = "section_name")
    private String sectionName;

    @Column(name = "is_active")
    private Boolean isActive;

    public ClassSection() {}

    public ClassSection(AcademicYear academicYear, SchoolClass schoolClass, String sectionName, Boolean isActive) {
        this.academicYear = academicYear;
        this.schoolClass = schoolClass;
        this.sectionName = sectionName;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AcademicYear getAcademicYear() { return academicYear; }
    public void setAcademicYear(AcademicYear academicYear) { this.academicYear = academicYear; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public String getSectionName() { return sectionName; }
    public void setSectionName(String sectionName) { this.sectionName = sectionName; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
