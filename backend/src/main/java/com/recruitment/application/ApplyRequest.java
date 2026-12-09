package com.recruitment.application;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ApplyRequest(
        @Size(max = 3000) String coverLetter,
        @Size(max = 500)
        @Pattern(regexp = "^https?://.+", message = "must be a valid http(s) link")
        String resumeUrl) {
}
