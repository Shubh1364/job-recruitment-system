package com.recruitment.application;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);

    @EntityGraph(attributePaths = {"job", "candidate"})
    List<JobApplication> findByCandidateIdOrderByAppliedAtDesc(Long candidateId);

    @EntityGraph(attributePaths = {"job", "candidate"})
    List<JobApplication> findByJobIdOrderByAppliedAtDesc(Long jobId);

    @EntityGraph(attributePaths = {"job", "candidate"})
    List<JobApplication> findByJobIdAndStatusOrderByAppliedAtDesc(Long jobId, ApplicationStatus status);
}
