package com.recruitment.job;

import com.recruitment.common.PageRequests;
import com.recruitment.common.PageResponse;
import com.recruitment.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    /** Public: search active jobs with optional filters. */
    @GetMapping
    public PageResponse<JobResponse> search(@RequestParam(required = false) String keyword,
                                            @RequestParam(required = false) String location,
                                            @RequestParam(required = false) JobType jobType,
                                            @RequestParam(required = false) Integer minSalary,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "10") int size) {
        return jobService.search(keyword, location, jobType, minSalary, PageRequests.newestFirst(page, size));
    }

    /** Recruiter: jobs posted by the current user, including inactive ones. */
    @GetMapping("/mine")
    @PreAuthorize("hasRole('RECRUITER')")
    public PageResponse<JobResponse> mine(@AuthenticationPrincipal UserPrincipal principal,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "10") int size) {
        return jobService.findByRecruiter(principal.getId(), PageRequests.newestFirst(page, size));
    }

    @GetMapping("/{id}")
    public JobResponse get(@PathVariable Long id) {
        return jobService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('RECRUITER')")
    public JobResponse create(@AuthenticationPrincipal UserPrincipal principal,
                              @Valid @RequestBody JobRequest request) {
        return jobService.create(principal, request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public JobResponse update(@AuthenticationPrincipal UserPrincipal principal,
                              @PathVariable Long id,
                              @Valid @RequestBody JobRequest request) {
        return jobService.update(principal, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public void delete(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        jobService.delete(principal, id);
    }
}
