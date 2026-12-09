package com.recruitment.common;

import java.time.Instant;
import java.util.Map;

/** Uniform error body returned by every failing endpoint. */
public record ApiError(int status, String message, Map<String, String> errors, Instant timestamp) {

    public static ApiError of(int status, String message, Map<String, String> errors) {
        return new ApiError(status, message, errors, Instant.now());
    }
}
