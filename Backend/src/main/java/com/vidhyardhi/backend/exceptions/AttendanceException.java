package com.vidhyardhi.backend.exceptions;

public class AttendanceException extends RuntimeException {
    private final int statusCode;

    public AttendanceException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
