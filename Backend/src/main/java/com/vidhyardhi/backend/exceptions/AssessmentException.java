package com.vidhyardhi.backend.exceptions;

public class AssessmentException extends RuntimeException {
    private final int statusCode;

    public AssessmentException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
