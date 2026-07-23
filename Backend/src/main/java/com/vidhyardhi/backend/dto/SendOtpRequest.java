package com.vidhyardhi.backend.dto;

import jakarta.validation.constraints.NotBlank;

public class SendOtpRequest {
    
    @NotBlank(message = "Identifier is required")
    private String identifier; // email or phone number

    public SendOtpRequest() {}

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }
}
