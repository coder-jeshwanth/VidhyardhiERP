package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "class_sections_subjects")
public class ClassSectionSubject {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "class_sections_id", nullable = true)
    private ClassSection classSection;

    @ManyToOne
    @JoinColumn(name = "class_id")
    private SchoolClass schoolClass;

    @ManyToOne
    @JoinColumn(name = "academic_year_id")
    private AcademicYear academicYear;

    @ManyToOne
    @JoinColumn(name = "subject_id")
    private Subject subject;

    @ManyToOne
    @JoinColumn(name = "class_teacher_id")
    private Teacher teacher;

    @Column(name = "is_active")
    private Boolean isActive;

    public ClassSectionSubject() {}

    public ClassSectionSubject(ClassSection classSection, AcademicYear academicYear, Subject subject, Teacher teacher, Boolean isActive) {
        this.classSection = classSection;
        this.schoolClass = classSection != null ? classSection.getSchoolClass() : null;
        this.academicYear = academicYear;
        this.subject = subject;
        this.teacher = teacher;
        this.isActive = isActive;
    }

    public ClassSectionSubject(ClassSection classSection, SchoolClass schoolClass, AcademicYear academicYear, Subject subject, Teacher teacher, Boolean isActive) {
        this.classSection = classSection;
        this.schoolClass = schoolClass;
        this.academicYear = academicYear;
        this.subject = subject;
        this.teacher = teacher;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public ClassSection getClassSection() { return classSection; }
    public void setClassSection(ClassSection classSection) { this.classSection = classSection; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public AcademicYear getAcademicYear() { return academicYear; }
    public void setAcademicYear(AcademicYear academicYear) { this.academicYear = academicYear; }

    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }

    public Teacher getTeacher() { return teacher; }
    public void setTeacher(Teacher teacher) { this.teacher = teacher; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
