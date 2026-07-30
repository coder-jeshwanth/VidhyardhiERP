package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;

public class TimetablePeriodRowDto {
    @JsonProperty("period_id")
    private Long periodId;

    @JsonProperty("period_name")
    private String periodName;

    @JsonProperty("time_label")
    private String timeLabel;

    @JsonProperty("is_break")
    private boolean isBreak;

    private Map<String, TimetableDayCellDto> days;

    public TimetablePeriodRowDto() {}

    public TimetablePeriodRowDto(Long periodId, String periodName, String timeLabel, boolean isBreak, Map<String, TimetableDayCellDto> days) {
        this.periodId = periodId;
        this.periodName = periodName;
        this.timeLabel = timeLabel;
        this.isBreak = isBreak;
        this.days = days;
    }

    public Long getPeriodId() { return periodId; }
    public void setPeriodId(Long periodId) { this.periodId = periodId; }

    public String getPeriodName() { return periodName; }
    public void setPeriodName(String periodName) { this.periodName = periodName; }

    public String getTimeLabel() { return timeLabel; }
    public void setTimeLabel(String timeLabel) { this.timeLabel = timeLabel; }

    public boolean getIsBreak() { return isBreak; }
    public void setIsBreak(boolean isBreak) { this.isBreak = isBreak; }

    public Map<String, TimetableDayCellDto> getDays() { return days; }
    public void setDays(Map<String, TimetableDayCellDto> days) { this.days = days; }
}
