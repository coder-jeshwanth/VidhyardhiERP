package com.vidhyardhi.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class VerifyOtpRequest {

    @NotBlank(message = "Identifier is required")
    private String identifier; // email or phone number
    
    @NotNull(message = "OTP is required")
    private Integer otp;

    public VerifyOtpRequest() {}

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }

    public Integer getOtp() { return otp; }
    public void setOtp(Integer otp) { this.otp = otp; }
}
