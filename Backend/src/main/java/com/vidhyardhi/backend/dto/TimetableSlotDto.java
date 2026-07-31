package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class TimetableSlotDto {
    private String id;
    private String date;
    private String day;
    
    @JsonProperty("timeSlot")
    private String timeSlot;
    
    private String subject;
    
    @JsonProperty("maxMarks")
    private Integer maxMarks;
    
    @JsonProperty("roomNo")
    private String roomNo;

    public TimetableSlotDto() {}

    public TimetableSlotDto(String id, String date, String day, String timeSlot, String subject, Integer maxMarks, String roomNo) {
        this.id = id;
        this.date = date;
        this.day = day;
        this.timeSlot = timeSlot;
        this.subject = subject;
        this.maxMarks = maxMarks;
        this.roomNo = roomNo;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getDay() { return day; }
    public void setDay(String day) { this.day = day; }

    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public Integer getMaxMarks() { return maxMarks; }
    public void setMaxMarks(Integer maxMarks) { this.maxMarks = maxMarks; }

    public String getRoomNo() { return roomNo; }
    public void setRoomNo(String roomNo) { this.roomNo = roomNo; }
}
