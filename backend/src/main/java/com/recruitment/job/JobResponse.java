package com.recruitment.job;

import java.time.Instant;

public record JobResponse(
        Long id,
        String title,
        String description,
        String company,
        String location,
        JobType jobType,
        Integer salaryMin,
        Integer salaryMax,
        boolean active,
        Long postedById,
        String postedByName,
        Instant createdAt) {

    public static JobResponse from(Job job) {
        return new JobResponse(
                job.getId(),
                job.getTitle(),
                job.getDescription(),
                job.getCompany(),
                job.getLocation(),
                job.getJobType(),
                job.getSalaryMin(),
                job.getSalaryMax(),
                job.isActive(),
                job.getPostedBy().getId(),
                job.getPostedBy().getFullName(),
                job.getCreatedAt());
    }
}
