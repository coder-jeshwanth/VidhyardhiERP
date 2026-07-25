package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "mapped_assessment_class")
public class MappedAssessmentClass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "assessment_id", foreignKey = @ForeignKey(name = "fk_mapped_class_assessment"))
    private Assessment assessment;

    @ManyToOne
    @JoinColumn(name = "class_id", foreignKey = @ForeignKey(name = "fk_mapped_class_school_class"))
    private SchoolClass schoolClass;

    public MappedAssessmentClass() {}

    public MappedAssessmentClass(Assessment assessment, SchoolClass schoolClass) {
        this.assessment = assessment;
        this.schoolClass = schoolClass;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Assessment getAssessment() { return assessment; }
    public void setAssessment(Assessment assessment) { this.assessment = assessment; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }
}
