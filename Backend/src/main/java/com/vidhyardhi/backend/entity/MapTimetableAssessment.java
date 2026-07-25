package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "map_timetable_assessment")
public class MapTimetableAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "assessment_id", foreignKey = @ForeignKey(name = "fk_timetable_assessment"))
    private Assessment assessment;

    @ManyToOne
    @JoinColumn(name = "class_id", foreignKey = @ForeignKey(name = "fk_timetable_school_class"))
    private SchoolClass schoolClass;

    @ManyToOne
    @JoinColumn(name = "class_section_subject_id", foreignKey = @ForeignKey(name = "fk_timetable_class_section_subject"))
    private ClassSectionSubject classSectionSubject;

    @Column(name = "from_timestamp")
    private Long fromTimestamp;

    @Column(name = "to_timestamp")
    private Long toTimestamp;

    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    public MapTimetableAssessment() {}

    public MapTimetableAssessment(Assessment assessment, SchoolClass schoolClass, ClassSectionSubject classSectionSubject, Long fromTimestamp, Long toTimestamp) {
        this.assessment = assessment;
        this.schoolClass = schoolClass;
        this.classSectionSubject = classSectionSubject;
        this.fromTimestamp = fromTimestamp;
        this.toTimestamp = toTimestamp;
        this.isDeleted = false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Assessment getAssessment() { return assessment; }
    public void setAssessment(Assessment assessment) { this.assessment = assessment; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public ClassSectionSubject getClassSectionSubject() { return classSectionSubject; }
    public void setClassSectionSubject(ClassSectionSubject classSectionSubject) { this.classSectionSubject = classSectionSubject; }

    public Long getFromTimestamp() { return fromTimestamp; }
    public void setFromTimestamp(Long fromTimestamp) { this.fromTimestamp = fromTimestamp; }

    public Long getToTimestamp() { return toTimestamp; }
    public void setToTimestamp(Long toTimestamp) { this.toTimestamp = toTimestamp; }

    public Boolean getIsDeleted() { return isDeleted != null ? isDeleted : false; }
    public void setIsDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; }
}
