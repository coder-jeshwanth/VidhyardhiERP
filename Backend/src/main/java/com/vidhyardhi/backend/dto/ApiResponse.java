package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse {
    
    private Integer statusCode;
    private Object message;
    private String role; // optional
    private String token; // optional

    public ApiResponse() {}

    public ApiResponse(Integer statusCode, Object message) {
        this.statusCode = statusCode;
        this.message = message;
    }

    public ApiResponse(Integer statusCode, Object message, String role) {
        this.statusCode = statusCode;
        this.message = message;
        this.role = role;
    }

    public ApiResponse(Integer statusCode, Object message, String role, String token) {
        this.statusCode = statusCode;
        this.message = message;
        this.role = role;
        this.token = token;
    }

    public Integer getStatusCode() { return statusCode; }
    public void setStatusCode(Integer statusCode) { this.statusCode = statusCode; }

    public Object getMessage() { return message; }
    public void setMessage(Object message) { this.message = message; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
