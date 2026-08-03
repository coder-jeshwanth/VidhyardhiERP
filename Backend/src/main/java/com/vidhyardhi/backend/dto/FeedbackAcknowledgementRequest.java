package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;

public class FeedbackAcknowledgementRequest {

    @Size(max = 2000, message = "Acknowledgement message cannot exceed 2000 characters")
    @JsonProperty("admin_acknowledgement")
    private String adminAcknowledgement;

    @JsonProperty("acknowledgement")
    private String acknowledgement;

    private String status;

    public String getAdminAcknowledgement() {
        if (adminAcknowledgement != null) return adminAcknowledgement;
        return acknowledgement;
    }
    public void setAdminAcknowledgement(String adminAcknowledgement) { this.adminAcknowledgement = adminAcknowledgement; }

    public String getAcknowledgement() { return acknowledgement; }
    public void setAcknowledgement(String acknowledgement) { this.acknowledgement = acknowledgement; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
