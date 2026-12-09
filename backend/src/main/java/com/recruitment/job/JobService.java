package com.recruitment.job;

import com.recruitment.common.BadRequestException;
import com.recruitment.common.PageResponse;
import com.recruitment.common.ResourceNotFoundException;
import com.recruitment.security.UserPrincipal;
import com.recruitment.user.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobService(JobRepository jobRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    public PageResponse<JobResponse> search(String keyword, String location, JobType jobType,
                                            Integer minSalary, Pageable pageable) {
        var page = jobRepository.findAll(JobSpecifications.search(keyword, location, jobType, minSalary), pageable);
        return PageResponse.from(page.map(JobResponse::from));
    }

    public JobResponse get(Long id) {
        return JobResponse.from(findJob(id));
    }

    public PageResponse<JobResponse> findByRecruiter(Long recruiterId, Pageable pageable) {
        return PageResponse.from(jobRepository.findByPostedById(recruiterId, pageable).map(JobResponse::from));
    }

    @Transactional
    public JobResponse create(UserPrincipal principal, JobRequest request) {
        validateSalaryRange(request);
        Job job = new Job(userRepository.getReferenceById(principal.getId()));
        copyFields(job, request);
        job.setActive(request.active() == null || request.active());
        return JobResponse.from(jobRepository.save(job));
    }

    @Transactional
    public JobResponse update(UserPrincipal principal, Long id, JobRequest request) {
        validateSalaryRange(request);
        Job job = findManageableJob(principal, id);
        copyFields(job, request);
        if (request.active() != null) {
            job.setActive(request.active());
        }
        return JobResponse.from(job);
    }

    @Transactional
    public void delete(UserPrincipal principal, Long id) {
        jobRepository.delete(findManageableJob(principal, id));
    }

    private Job findJob(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job " + id + " not found"));
    }

    /** Recruiters may only manage their own jobs; admins may manage any job. */
    private Job findManageableJob(UserPrincipal principal, Long id) {
        Job job = findJob(id);
        if (!principal.isAdmin() && !job.isPostedBy(principal.getId())) {
            throw new AccessDeniedException("You can only manage your own jobs");
        }
        return job;
    }

    private void copyFields(Job job, JobRequest request) {
        job.setTitle(request.title().trim());
        job.setDescription(request.description().trim());
        job.setCompany(request.company().trim());
        job.setLocation(request.location().trim());
        job.setJobType(request.jobType());
        job.setSalaryMin(request.salaryMin());
        job.setSalaryMax(request.salaryMax());
    }

    private void validateSalaryRange(JobRequest request) {
        if (request.salaryMin() != null && request.salaryMax() != null && request.salaryMin() > request.salaryMax()) {
            throw new BadRequestException("Minimum salary cannot be greater than maximum salary");
        }
    }
}
