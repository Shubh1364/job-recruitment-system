package com.recruitment.common;

/** Thrown when a request conflicts with existing data, e.g. a duplicate email (HTTP 409). */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
