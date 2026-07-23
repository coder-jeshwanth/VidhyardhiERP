package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

public class AcademicYearRequest {

    @JsonProperty("from_timestamp")
    private LocalDateTime fromTimestamp;

    @JsonProperty("to_timestamp")
    private LocalDateTime toTimestamp;

    @JsonProperty("is_active")
    private Boolean isActive;

    public AcademicYearRequest() {}

    public LocalDateTime getFromTimestamp() { return fromTimestamp; }
    public void setFromTimestamp(LocalDateTime fromTimestamp) { this.fromTimestamp = fromTimestamp; }

    public LocalDateTime getToTimestamp() { return toTimestamp; }
    public void setToTimestamp(LocalDateTime toTimestamp) { this.toTimestamp = toTimestamp; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
