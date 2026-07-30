package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AssessmentTimetableSlotDto {
    private String date;
    private String day;
    private String subject;

    @JsonProperty("time_slot")
    private String timeSlot;

    @JsonProperty("max_marks")
    private Integer maxMarks;

    public AssessmentTimetableSlotDto() {}

    public AssessmentTimetableSlotDto(String date, String day, String subject, String timeSlot, Integer maxMarks) {
        this.date = date;
        this.day = day;
        this.subject = subject;
        this.timeSlot = timeSlot;
        this.maxMarks = maxMarks;
    }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getDay() { return day; }
    public void setDay(String day) { this.day = day; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }
}
