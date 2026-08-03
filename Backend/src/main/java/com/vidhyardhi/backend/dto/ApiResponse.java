package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse {
    
    private Integer statusCode;
    private Object message;
    private Object data;
    private String role; // optional
    private String token; // optional

    private String firstName; // optional
    private String lastName; // optional

    private java.util.List<ParentStudentDto> students; // optional for Parent role

    public ApiResponse() {}

    public ApiResponse(Integer statusCode, String message, Object data) {
        this.statusCode = statusCode;
        this.message = message;
        this.data = data;
    }

    public ApiResponse(Integer statusCode, Object message) {
        this.statusCode = statusCode;
        if (message instanceof String) {
            this.message = message;
        } else {
            this.data = message;
        }
    }

    public ApiResponse(Integer statusCode, Object message, String role) {
        this.statusCode = statusCode;
        if (message instanceof String) {
            this.message = message;
        } else {
            this.data = message;
        }
        this.role = role;
    }

    public ApiResponse(Integer statusCode, Object message, String role, String token) {
        this.statusCode = statusCode;
        if (message instanceof String) {
            this.message = message;
        } else {
            this.data = message;
        }
        this.role = role;
        this.token = token;
    }

    public ApiResponse(Integer statusCode, Object message, String role, String token, String firstName, String lastName) {
        this.statusCode = statusCode;
        if (message instanceof String) {
            this.message = message;
        } else {
            this.data = message;
        }
        this.role = role;
        this.token = token;
        this.firstName = firstName;
        this.lastName = lastName;
    }

    public Integer getStatusCode() { return statusCode; }
    public void setStatusCode(Integer statusCode) { this.statusCode = statusCode; }

    public Object getMessage() { return message; }
    public void setMessage(Object message) { this.message = message; }

    @JsonProperty("data")
    public Object getData() { return data; }
    public void setData(Object data) { this.data = data; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    @JsonProperty("first_name")
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    @JsonProperty("last_name")
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public java.util.List<ParentStudentDto> getStudents() { return students; }
    public void setStudents(java.util.List<ParentStudentDto> students) { this.students = students; }
}
