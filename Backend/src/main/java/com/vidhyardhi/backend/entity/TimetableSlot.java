package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.time.DayOfWeek;

@Entity
@Table(name = "timetable_slots", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"school_class_id", "class_section_id", "time_period_id", "day_of_week"})
})
public class TimetableSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "school_class_id", nullable = false, foreignKey = @ForeignKey(name = "fk_slot_school_class"))
    private SchoolClass schoolClass;

    @ManyToOne
    @JoinColumn(name = "class_section_id", nullable = true, foreignKey = @ForeignKey(name = "fk_slot_class_section"))
    private ClassSection classSection;

    @ManyToOne
    @JoinColumn(name = "time_period_id", nullable = false, foreignKey = @ForeignKey(name = "fk_slot_time_period"))
    private TimePeriod timePeriod;

    @Enumerated(EnumType.STRING)
    @Column(name = "day_of_week", nullable = false)
    private DayOfWeek dayOfWeek;

    @ManyToOne
    @JoinColumn(name = "class_section_subject_id", foreignKey = @ForeignKey(name = "fk_slot_class_section_subject"))
    private ClassSectionSubject classSectionSubject;

    @ManyToOne
    @JoinColumn(name = "teacher_id", foreignKey = @ForeignKey(name = "fk_slot_teacher"))
    private Teacher teacher;

    public TimetableSlot() {}

    public TimetableSlot(SchoolClass schoolClass, ClassSection classSection, TimePeriod timePeriod, DayOfWeek dayOfWeek, ClassSectionSubject classSectionSubject) {
        this.schoolClass = schoolClass;
        this.classSection = classSection;
        this.timePeriod = timePeriod;
        this.dayOfWeek = dayOfWeek;
        this.classSectionSubject = classSectionSubject;
    }

    public TimetableSlot(SchoolClass schoolClass, ClassSection classSection, TimePeriod timePeriod, DayOfWeek dayOfWeek, ClassSectionSubject classSectionSubject, Teacher teacher) {
        this.schoolClass = schoolClass;
        this.classSection = classSection;
        this.timePeriod = timePeriod;
        this.dayOfWeek = dayOfWeek;
        this.classSectionSubject = classSectionSubject;
        this.teacher = teacher;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public SchoolClass getSchoolClass() { return schoolClass; }
    public void setSchoolClass(SchoolClass schoolClass) { this.schoolClass = schoolClass; }

    public ClassSection getClassSection() { return classSection; }
    public void setClassSection(ClassSection classSection) { this.classSection = classSection; }

    public TimePeriod getTimePeriod() { return timePeriod; }
    public void setTimePeriod(TimePeriod timePeriod) { this.timePeriod = timePeriod; }

    public DayOfWeek getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(DayOfWeek dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public ClassSectionSubject getClassSectionSubject() { return classSectionSubject; }
    public void setClassSectionSubject(ClassSectionSubject classSectionSubject) { this.classSectionSubject = classSectionSubject; }

    public Teacher getTeacher() { return teacher; }
    public void setTeacher(Teacher teacher) { this.teacher = teacher; }
}
