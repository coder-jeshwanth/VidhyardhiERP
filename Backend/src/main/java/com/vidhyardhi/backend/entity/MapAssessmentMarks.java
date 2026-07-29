package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "map_assessment_marks")
public class MapAssessmentMarks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "assessment_id", foreignKey = @ForeignKey(name = "fk_marks_assessment"))
    private Assessment assessment;

    @ManyToOne
    @JoinColumn(name = "class_id", foreignKey = @ForeignKey(name = "fk_marks_school_class"))
    private SchoolClass schoolClass;

    @ManyToOne
    @JoinColumn(name = "student_id", foreignKey = @ForeignKey(name = "fk_marks_student"))
    private Student student;

    @ManyToOne
    @JoinColumn(name = "class_section_subject_id", foreignKey = @ForeignKey(name = "fk_marks_class_section_subject"))
    private ClassSectionSubject classSectionSubject;

    @Column(name = "obtained_marks")
    private Double obtainedMarks;

    public MapAssessmentMarks() {}

    public MapAssessmentMarks(Assessment assessment, SchoolClass schoolClass, Student student, ClassSectionSubject classSectionSubject, Double obtainedMarks) {
        this.assessment = assessment;
        this.schoolClass = schoolClass;
        this.student = student;
        this.classSectionSubject = classSectionSubject;
        this.obtainedMarks = obtainedMarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Assessment getAssessment() { return assessment; }
    public void setAssessment(Assessment assessment) { this.assessment = assessment; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public ClassSectionSubject getClassSectionSubject() { return classSectionSubject; }
    public void setClassSectionSubject(ClassSectionSubject classSectionSubject) { this.classSectionSubject = classSectionSubject; }

    public Subject getSubject() {
        return classSectionSubject != null ? classSectionSubject.getSubject() : null;
    }

    public Double getObtainedMarks() { return obtainedMarks; }
    public void setObtainedMarks(Double obtainedMarks) { this.obtainedMarks = obtainedMarks; }
}

