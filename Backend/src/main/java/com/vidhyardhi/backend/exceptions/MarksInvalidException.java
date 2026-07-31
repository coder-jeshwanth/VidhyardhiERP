package com.vidhyardhi.backend.exceptions;

public class MarksInvalidException extends RuntimeException {
    private final int statusCode;

    public MarksInvalidException(String message) {
        super(message);
        this.statusCode = 400;
    }

    public MarksInvalidException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
