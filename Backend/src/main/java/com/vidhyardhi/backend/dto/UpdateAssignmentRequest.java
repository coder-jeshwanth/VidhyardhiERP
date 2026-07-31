package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;

public class UpdateAssignmentRequest {

    private String title;

    @JsonProperty("due_date")
    @JsonAlias({"dueDate", "due_date"})
    private LocalDate dueDate;

    @JsonProperty("teacher_id")
    @JsonAlias({"teacherId", "teacher_id"})
    private Long teacherId;

    @JsonProperty("is_accepting")
    @JsonAlias({"isAccepting", "is_accepting"})
    private Boolean isAccepting;

    public UpdateAssignmentRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public Boolean getIsAccepting() { return isAccepting; }
    public void setIsAccepting(Boolean isAccepting) { this.isAccepting = isAccepting; }
}
