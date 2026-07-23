package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "teacher_subject_mapping")
public class TeacherSubjectMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "teacher_id", nullable = false)
    private Teacher teacher;

    @ManyToOne
    @JoinColumn(name = "class_section_subject_id", nullable = false)
    private ClassSectionSubject classSectionSubject;

    @Column(name = "is_active")
    private Boolean isActive = true;

    public TeacherSubjectMapping() {}

    public TeacherSubjectMapping(Teacher teacher, ClassSectionSubject classSectionSubject) {
        this.teacher = teacher;
        this.classSectionSubject = classSectionSubject;
        this.isActive = true;
    }

    public TeacherSubjectMapping(Teacher teacher, ClassSectionSubject classSectionSubject, Boolean isActive) {
        this.teacher = teacher;
        this.classSectionSubject = classSectionSubject;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Teacher getTeacher() { return teacher; }
    public void setTeacher(Teacher teacher) { this.teacher = teacher; }

    public ClassSectionSubject getClassSectionSubject() { return classSectionSubject; }
    public void setClassSectionSubject(ClassSectionSubject classSectionSubject) { this.classSectionSubject = classSectionSubject; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
