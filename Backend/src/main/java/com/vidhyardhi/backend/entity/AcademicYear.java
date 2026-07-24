package com.vidhyardhi.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "academic_year")
public class AcademicYear {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "from_timestamp")
    private LocalDateTime fromTimestamp;

    @Column(name = "to_timestamp")
    private LocalDateTime toTimestamp;

    public AcademicYear() {}

    public AcademicYear(LocalDateTime fromTimestamp, LocalDateTime toTimestamp) {
        this.fromTimestamp = fromTimestamp;
        this.toTimestamp = toTimestamp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDateTime getFromTimestamp() { return fromTimestamp; }
    public void setFromTimestamp(LocalDateTime fromTimestamp) { this.fromTimestamp = fromTimestamp; }

    public LocalDateTime getToTimestamp() { return toTimestamp; }
    public void setToTimestamp(LocalDateTime toTimestamp) { this.toTimestamp = toTimestamp; }
}
