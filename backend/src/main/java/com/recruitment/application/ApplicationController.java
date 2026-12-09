package com.recruitment.application;

import com.recruitment.security.UserPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    /** Candidate: apply to a job (once per job). */
    @PostMapping("/jobs/{jobId}/applications")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CANDIDATE')")
    public ApplicationResponse apply(@AuthenticationPrincipal UserPrincipal principal,
                                     @PathVariable Long jobId,
                                     @Valid @RequestBody ApplyRequest request) {
        return applicationService.apply(principal, jobId, request);
    }

    /** Recruiter/admin: list applications for a job, optionally filtered by status. */
    @GetMapping("/jobs/{jobId}/applications")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public List<ApplicationResponse> forJob(@AuthenticationPrincipal UserPrincipal principal,
                                            @PathVariable Long jobId,
                                            @RequestParam(required = false) ApplicationStatus status) {
        return applicationService.findForJob(principal, jobId, status);
    }

    /** Candidate: my applications. */
    @GetMapping("/applications/mine")
    @PreAuthorize("hasRole('CANDIDATE')")
    public List<ApplicationResponse> mine(@AuthenticationPrincipal UserPrincipal principal) {
        return applicationService.findMine(principal);
    }

    /** Recruiter/admin: move an application through the hiring pipeline. */
    @PatchMapping("/applications/{id}/status")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public ApplicationResponse updateStatus(@AuthenticationPrincipal UserPrincipal principal,
                                            @PathVariable Long id,
                                            @Valid @RequestBody UpdateStatusRequest request) {
        return applicationService.updateStatus(principal, id, request.status());
    }

    /** Candidate: withdraw an application. */
    @DeleteMapping("/applications/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('CANDIDATE')")
    public void withdraw(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        applicationService.withdraw(principal, id);
    }
}
