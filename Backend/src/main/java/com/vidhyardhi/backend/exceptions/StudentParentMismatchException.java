package com.vidhyardhi.backend.exceptions;

public class StudentParentMismatchException extends RuntimeException {
    private final int statusCode;

    public StudentParentMismatchException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
