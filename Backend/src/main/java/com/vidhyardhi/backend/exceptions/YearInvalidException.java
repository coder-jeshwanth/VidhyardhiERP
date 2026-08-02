package com.vidhyardhi.backend.exceptions;

public class YearInvalidException extends RuntimeException {
    private final int statusCode;

    public YearInvalidException(String message) {
        super(message);
        this.statusCode = 400;
    }

    public YearInvalidException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
