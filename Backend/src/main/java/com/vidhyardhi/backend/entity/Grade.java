package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "grade")
public class Grade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "assessment_id", foreignKey = @ForeignKey(name = "fk_grade_assessment"))
    private Assessment assessment;

    @Column(name = "grade_name")
    private String gradeName;

    @Column(name = "from_num")
    private Integer fromNum;

    @Column(name = "to_num")
    private Integer toNum;

    @Column(name = "grade_description")
    private String gradeDescription;

    public Grade() {}

    public Grade(Assessment assessment, String gradeName, Integer fromNum, Integer toNum, String gradeDescription) {
        this.assessment = assessment;
        this.gradeName = gradeName;
        this.fromNum = fromNum;
        this.toNum = toNum;
        this.gradeDescription = gradeDescription;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Assessment getAssessment() { return assessment; }
    public void setAssessment(Assessment assessment) { this.assessment = assessment; }

    public String getGradeName() { return gradeName; }
    public void setGradeName(String gradeName) { this.gradeName = gradeName; }

    public Integer getFromNum() { return fromNum; }
    public void setFromNum(Integer fromNum) { this.fromNum = fromNum; }

    public Integer getToNum() { return toNum; }
    public void setToNum(Integer toNum) { this.toNum = toNum; }

    public String getGradeDescription() { return gradeDescription; }
    public void setGradeDescription(String gradeDescription) { this.gradeDescription = gradeDescription; }
}
