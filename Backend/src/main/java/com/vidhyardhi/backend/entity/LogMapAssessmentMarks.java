package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "log_map_assessment_marks")
public class LogMapAssessmentMarks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "map_assessment_marks_id", foreignKey = @ForeignKey(name = "fk_log_marks_map"))
    private MapAssessmentMarks mapAssessmentMarks;

    @ManyToOne
    @JoinColumn(name = "user_id", foreignKey = @ForeignKey(name = "fk_log_marks_user"))
    private User user;

    @Column(name = "timestamp")
    private LocalDateTime timestamp;

    public LogMapAssessmentMarks() {}

    public LogMapAssessmentMarks(MapAssessmentMarks mapAssessmentMarks, User user, LocalDateTime timestamp) {
        this.mapAssessmentMarks = mapAssessmentMarks;
        this.user = user;
        this.timestamp = timestamp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MapAssessmentMarks getMapAssessmentMarks() { return mapAssessmentMarks; }
    public void setMapAssessmentMarks(MapAssessmentMarks mapAssessmentMarks) { this.mapAssessmentMarks = mapAssessmentMarks; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
