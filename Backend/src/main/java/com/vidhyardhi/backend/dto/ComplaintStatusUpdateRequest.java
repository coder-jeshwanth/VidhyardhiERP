package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;

public class ComplaintStatusUpdateRequest {

    private String status; // 'Open', 'In Progress' / 'inProcess', 'Resolved'

    @Size(max = 2000, message = "Response cannot exceed 2000 characters")
    @JsonProperty("admin_response")
    private String adminResponse;

    @JsonProperty("official_response")
    private String officialResponse;

    @JsonProperty("response")
    private String response;

    @JsonProperty("assigned_to")
    private String assignedTo;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAdminResponse() {
        if (adminResponse != null) return adminResponse;
        if (officialResponse != null) return officialResponse;
        return response;
    }
    public void setAdminResponse(String adminResponse) { this.adminResponse = adminResponse; }

    public String getOfficialResponse() { return officialResponse; }
    public void setOfficialResponse(String officialResponse) { this.officialResponse = officialResponse; }

    public String getResponse() { return response; }
    public void setResponse(String response) { this.response = response; }

    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }
}
