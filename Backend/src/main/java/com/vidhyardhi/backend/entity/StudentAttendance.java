package com.vidhyardhi.backend.entity;

import com.vidhyardhi.backend.enums.AttendanceStatus;
import jakarta.persistence.*;

@Entity
@Table(name = "student_attendance")
public class StudentAttendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "attendance_id", nullable = false, foreignKey = @ForeignKey(name = "fk_detail_attendance"))
    private Attendance attendance;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_detail_student"))
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(name = "attendance_status", nullable = false)
    private AttendanceStatus status;

    @Column(name = "remarks")
    private String remarks;

    public StudentAttendance() {}

    public StudentAttendance(Attendance attendance, Student student, AttendanceStatus status, String remarks) {
        this.attendance = attendance;
        this.student = student;
        this.status = status;
        this.remarks = remarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Attendance getAttendance() { return attendance; }
    public void setAttendance(Attendance attendance) { this.attendance = attendance; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public AttendanceStatus getStatus() { return status; }
    public void setStatus(AttendanceStatus status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
