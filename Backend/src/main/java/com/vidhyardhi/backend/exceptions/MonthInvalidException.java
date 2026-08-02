package com.vidhyardhi.backend.exceptions;

public class MonthInvalidException extends RuntimeException {
    private final int statusCode;

    public MonthInvalidException(String message) {
        super(message);
        this.statusCode = 400;
    }

    public MonthInvalidException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
