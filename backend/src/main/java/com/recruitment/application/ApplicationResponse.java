package com.recruitment.application;

import java.time.Instant;

public record ApplicationResponse(
        Long id,
        Long jobId,
        String jobTitle,
        String company,
        Long candidateId,
        String candidateName,
        String candidateEmail,
        String coverLetter,
        String resumeUrl,
        ApplicationStatus status,
        Instant appliedAt) {

    public static ApplicationResponse from(JobApplication application) {
        return new ApplicationResponse(
                application.getId(),
                application.getJob().getId(),
                application.getJob().getTitle(),
                application.getJob().getCompany(),
                application.getCandidate().getId(),
                application.getCandidate().getFullName(),
                application.getCandidate().getEmail(),
                application.getCoverLetter(),
                application.getResumeUrl(),
                application.getStatus(),
                application.getAppliedAt());
    }
}
