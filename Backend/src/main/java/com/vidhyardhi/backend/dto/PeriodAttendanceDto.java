package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalTime;
import java.util.List;

public class PeriodAttendanceDto {

    @JsonProperty("period_id")
    private Long periodId;

    @JsonProperty("period_name")
    private String periodName;

    @JsonProperty("start_time")
    private LocalTime startTime;

    @JsonProperty("end_time")
    private LocalTime endTime;

    @JsonProperty("attendance_id")
    private Long attendanceId; // null if not recorded

    @JsonProperty("is_recorded")
    private boolean isRecorded;

    @JsonProperty("is_editable")
    private boolean isEditable;

    private List<StudentAttendanceInfoDto> students;

    public PeriodAttendanceDto() {}

    public PeriodAttendanceDto(Long periodId, String periodName, LocalTime startTime, LocalTime endTime, Long attendanceId, boolean isRecorded, boolean isEditable, List<StudentAttendanceInfoDto> students) {
        this.periodId = periodId;
        this.periodName = periodName;
        this.startTime = startTime;
        this.endTime = endTime;
        this.attendanceId = attendanceId;
        this.isRecorded = isRecorded;
        this.isEditable = isEditable;
        this.students = students;
    }

    public Long getPeriodId() { return periodId; }
    public void setPeriodId(Long periodId) { this.periodId = periodId; }

    public String getPeriodName() { return periodName; }
    public void setPeriodName(String periodName) { this.periodName = periodName; }

    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }

    public Long getAttendanceId() { return attendanceId; }
    public void setAttendanceId(Long attendanceId) { this.attendanceId = attendanceId; }

    public boolean getIsRecorded() { return isRecorded; }
    public void setIsRecorded(boolean isRecorded) { this.isRecorded = isRecorded; }

    public boolean getIsEditable() { return isEditable; }
    public void setIsEditable(boolean isEditable) { this.isEditable = isEditable; }

    public List<StudentAttendanceInfoDto> getStudents() { return students; }
    public void setStudents(List<StudentAttendanceInfoDto> students) { this.students = students; }
}
