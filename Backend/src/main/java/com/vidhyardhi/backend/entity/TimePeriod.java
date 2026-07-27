package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "time_periods")
public class TimePeriod {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "academic_year_id", nullable = false, foreignKey = @ForeignKey(name = "fk_period_academic_year"))
    private AcademicYear academicYear;

    @ManyToOne
    @JoinColumn(name = "school_class_id", nullable = false, foreignKey = @ForeignKey(name = "fk_period_school_class"))
    private SchoolClass schoolClass;

    @Column(name = "period_name", nullable = false)
    private String periodName;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "is_break", nullable = false)
    private Boolean isBreak = false;

    @Column(name = "sequence_order", nullable = false)
    private Integer sequenceOrder;

    public TimePeriod() {}

    public TimePeriod(AcademicYear academicYear, SchoolClass schoolClass, String periodName, LocalTime startTime, LocalTime endTime, Boolean isBreak, Integer sequenceOrder) {
        this.academicYear = academicYear;
        this.schoolClass = schoolClass;
        this.periodName = periodName;
        this.startTime = startTime;
        this.endTime = endTime;
        this.isBreak = isBreak != null ? isBreak : false;
        this.sequenceOrder = sequenceOrder;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AcademicYear getAcademicYear() { return academicYear; }
    public void setAcademicYear(AcademicYear academicYear) { this.academicYear = academicYear; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public String getPeriodName() { return periodName; }
    public void setPeriodName(String periodName) { this.periodName = periodName; }

    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }

    public Boolean getIsBreak() { return isBreak != null ? isBreak : false; }
    public void setIsBreak(Boolean isBreak) { this.isBreak = isBreak; }

    public Integer getSequenceOrder() { return sequenceOrder; }
    public void setSequenceOrder(Integer sequenceOrder) { this.sequenceOrder = sequenceOrder; }
}
