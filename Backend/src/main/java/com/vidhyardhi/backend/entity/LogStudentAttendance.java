package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "log_student_attendance")
public class LogStudentAttendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_log_attendance_student"))
    private Student student;

    @ManyToOne
    @JoinColumn(name = "attendance_id", nullable = false, foreignKey = @ForeignKey(name = "fk_log_attendance_header"))
    private Attendance attendance;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_log_attendance_user"))
    private User user;

    @ManyToOne
    @JoinColumn(name = "teacher_id", nullable = true, foreignKey = @ForeignKey(name = "fk_log_attendance_teacher"))
    private Teacher teacher;

    @Column(name = "status", nullable = false)
    private Boolean status;

    @Column(name = "remarks")
    private String remarks;

    @Column(name = "timestamp", nullable = false)
    private LocalDateTime timestamp;

    public LogStudentAttendance() {}

    public LogStudentAttendance(Student student, Attendance attendance, User user, Teacher teacher, Boolean status, String remarks, LocalDateTime timestamp) {
        this.student = student;
        this.attendance = attendance;
        this.user = user;
        this.teacher = teacher;
        this.status = status;
        this.remarks = remarks;
        this.timestamp = timestamp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public Attendance getAttendance() { return attendance; }
    public void setAttendance(Attendance attendance) { this.attendance = attendance; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Teacher getTeacher() { return teacher; }
    public void setTeacher(Teacher teacher) { this.teacher = teacher; }

    public Boolean getStatus() { return status; }
    public void setStatus(Boolean status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
