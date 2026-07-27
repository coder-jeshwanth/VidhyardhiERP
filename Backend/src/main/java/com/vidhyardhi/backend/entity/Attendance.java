package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance", uniqueConstraints = {
    @UniqueConstraint(name = "uk_attendance_class_section_period_date", columnNames = {"school_class_id", "class_section_id", "time_period_id", "attendance_date"})
})
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "attendance_date", nullable = false)
    private LocalDate date;

    @ManyToOne
    @JoinColumn(name = "school_class_id", nullable = false, foreignKey = @ForeignKey(name = "fk_attendance_school_class"))
    private SchoolClass schoolClass;

    @ManyToOne
    @JoinColumn(name = "class_section_id", nullable = true, foreignKey = @ForeignKey(name = "fk_attendance_class_section"))
    private ClassSection classSection;

    @ManyToOne
    @JoinColumn(name = "time_period_id", nullable = false, foreignKey = @ForeignKey(name = "fk_attendance_time_period"))
    private TimePeriod timePeriod;

    @ManyToOne
    @JoinColumn(name = "class_sections_subjects_id", nullable = true, foreignKey = @ForeignKey(name = "fk_attendance_class_section_subject"))
    private ClassSectionSubject classSectionSubject;

    @ManyToOne
    @JoinColumn(name = "recorded_by", nullable = false, foreignKey = @ForeignKey(name = "fk_attendance_recorder"))
    private User recordedBy;

    @Column(name = "recorded_at", nullable = false)
    private LocalDateTime recordedAt;

    public Attendance() {}

    public Attendance(LocalDate date, SchoolClass schoolClass, ClassSection classSection, TimePeriod timePeriod, ClassSectionSubject classSectionSubject, User recordedBy, LocalDateTime recordedAt) {
        this.date = date;
        this.schoolClass = schoolClass;
        this.classSection = classSection;
        this.timePeriod = timePeriod;
        this.classSectionSubject = classSectionSubject;
        this.recordedBy = recordedBy;
        this.recordedAt = recordedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public ClassSection getClassSection() { return classSection; }
    public void setClassSection(ClassSection classSection) { this.classSection = classSection; }

    public TimePeriod getTimePeriod() { return timePeriod; }
    public void setTimePeriod(TimePeriod timePeriod) { this.timePeriod = timePeriod; }

    public ClassSectionSubject getClassSectionSubject() { return classSectionSubject; }
    public void setClassSectionSubject(ClassSectionSubject classSectionSubject) { this.classSectionSubject = classSectionSubject; }

    public User getRecordedBy() { return recordedBy; }
    public void setRecordedBy(User recordedBy) { this.recordedBy = recordedBy; }

    public LocalDateTime getRecordedAt() { return recordedAt; }
    public void setRecordedAt(LocalDateTime recordedAt) { this.recordedAt = recordedAt; }
}
