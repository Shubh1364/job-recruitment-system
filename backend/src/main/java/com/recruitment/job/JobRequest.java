package com.recruitment.job;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** Payload for creating or updating a job. {@code active} defaults to true when omitted. */
public record JobRequest(
        @NotBlank @Size(max = 150) String title,
        @NotBlank @Size(max = 5000) String description,
        @NotBlank @Size(max = 120) String company,
        @NotBlank @Size(max = 120) String location,
        @NotNull JobType jobType,
        @PositiveOrZero Integer salaryMin,
        @PositiveOrZero Integer salaryMax,
        Boolean active) {
}
