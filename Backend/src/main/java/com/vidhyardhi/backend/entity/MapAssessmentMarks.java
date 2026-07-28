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
    @JoinColumn(name = "subject_id", foreignKey = @ForeignKey(name = "fk_marks_subject"))
    private Subject subject;

    @Column(name = "obtained_marks")
    private Double obtainedMarks;

    public MapAssessmentMarks() {}

    public MapAssessmentMarks(Assessment assessment, SchoolClass schoolClass, Student student, Subject subject, Double obtainedMarks) {
        this.assessment = assessment;
        this.schoolClass = schoolClass;
        this.student = student;
        this.subject = subject;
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

    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }

    public Double getObtainedMarks() { return obtainedMarks; }
    public void setObtainedMarks(Double obtainedMarks) { this.obtainedMarks = obtainedMarks; }
}
