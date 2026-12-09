package com.recruitment.application;

import com.recruitment.common.BadRequestException;
import com.recruitment.common.ConflictException;
import com.recruitment.common.ResourceNotFoundException;
import com.recruitment.job.Job;
import com.recruitment.job.JobRepository;
import com.recruitment.security.UserPrincipal;
import com.recruitment.user.UserRepository;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public ApplicationService(JobApplicationRepository applicationRepository,
                              JobRepository jobRepository,
                              UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ApplicationResponse apply(UserPrincipal principal, Long jobId, ApplyRequest request) {
        Job job = findJob(jobId);
        if (!job.isActive()) {
            throw new BadRequestException("This job is no longer accepting applications");
        }
        if (applicationRepository.existsByJobIdAndCandidateId(jobId, principal.getId())) {
            throw new ConflictException("You have already applied to this job");
        }
        var candidate = userRepository.getReferenceById(principal.getId());
        var application = new JobApplication(job, candidate, blankToNull(request.coverLetter()), request.resumeUrl());
        return ApplicationResponse.from(applicationRepository.save(application));
    }

    public List<ApplicationResponse> findMine(UserPrincipal principal) {
        return applicationRepository.findByCandidateIdOrderByAppliedAtDesc(principal.getId()).stream()
                .map(ApplicationResponse::from)
                .toList();
    }

    public List<ApplicationResponse> findForJob(UserPrincipal principal, Long jobId, ApplicationStatus status) {
        assertCanManage(principal, findJob(jobId));
        List<JobApplication> applications = status == null
                ? applicationRepository.findByJobIdOrderByAppliedAtDesc(jobId)
                : applicationRepository.findByJobIdAndStatusOrderByAppliedAtDesc(jobId, status);
        return applications.stream().map(ApplicationResponse::from).toList();
    }

    @Transactional
    public ApplicationResponse updateStatus(UserPrincipal principal, Long applicationId, ApplicationStatus status) {
        JobApplication application = findApplication(applicationId);
        assertCanManage(principal, application.getJob());
        application.setStatus(status);
        return ApplicationResponse.from(application);
    }

    @Transactional
    public void withdraw(UserPrincipal principal, Long applicationId) {
        JobApplication application = findApplication(applicationId);
        if (!application.getCandidate().getId().equals(principal.getId())) {
            throw new AccessDeniedException("You can only withdraw your own applications");
        }
        applicationRepository.delete(application);
    }

    private Job findJob(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job " + id + " not found"));
    }

    private JobApplication findApplication(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application " + id + " not found"));
    }

    /** Only the recruiter who posted the job (or an admin) may see and update its applications. */
    private void assertCanManage(UserPrincipal principal, Job job) {
        if (!principal.isAdmin() && !job.isPostedBy(principal.getId())) {
            throw new AccessDeniedException("You can only manage applications for your own jobs");
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
