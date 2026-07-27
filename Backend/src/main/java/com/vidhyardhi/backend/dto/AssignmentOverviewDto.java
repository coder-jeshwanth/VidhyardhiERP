package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class AssignmentOverviewDto {

    @JsonProperty("total_assignments")
    private int totalAssignments;

    @JsonProperty("active_assignments")
    private int activeAssignments;

    @JsonProperty("completed_assignments")
    private int completedAssignments;

    private List<AssignmentResponseDto> assignments;

    public AssignmentOverviewDto() {}

    public AssignmentOverviewDto(int totalAssignments, int activeAssignments, int completedAssignments, List<AssignmentResponseDto> assignments) {
        this.totalAssignments = totalAssignments;
        this.activeAssignments = activeAssignments;
        this.completedAssignments = completedAssignments;
        this.assignments = assignments;
    }

    public int getTotalAssignments() { return totalAssignments; }
    public void setTotalAssignments(int totalAssignments) { this.totalAssignments = totalAssignments; }

    public int getActiveAssignments() { return activeAssignments; }
    public void setActiveAssignments(int activeAssignments) { this.activeAssignments = activeAssignments; }

    public int getCompletedAssignments() { return completedAssignments; }
    public void setCompletedAssignments(int completedAssignments) { this.completedAssignments = completedAssignments; }

    public List<AssignmentResponseDto> getAssignments() { return assignments; }
    public void setAssignments(List<AssignmentResponseDto> assignments) { this.assignments = assignments; }
}
