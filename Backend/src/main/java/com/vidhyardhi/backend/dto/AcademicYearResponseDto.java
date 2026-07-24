package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

public class AcademicYearResponseDto {

    private Long id;

    @JsonProperty("from_timestamp")
    private LocalDateTime fromTimestamp;

    @JsonProperty("to_timestamp")
    private LocalDateTime toTimestamp;

    public AcademicYearResponseDto() {}

    public AcademicYearResponseDto(Long id, LocalDateTime fromTimestamp, LocalDateTime toTimestamp) {
        this.id = id;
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
