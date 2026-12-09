package com.recruitment.application;

import com.recruitment.job.Job;
import com.recruitment.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "job_applications",
        uniqueConstraints = @UniqueConstraint(columnNames = {"job_id", "candidate_id"}))
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Job job;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User candidate;

    @Column(length = 3000)
    private String coverLetter;

    @Column(length = 500)
    private String resumeUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant appliedAt;

    protected JobApplication() {
        // required by JPA
    }

    public JobApplication(Job job, User candidate, String coverLetter, String resumeUrl) {
        this.job = job;
        this.candidate = candidate;
        this.coverLetter = coverLetter;
        this.resumeUrl = resumeUrl;
    }

    public Long getId() { return id; }
    public Job getJob() { return job; }
    public User getCandidate() { return candidate; }
    public String getCoverLetter() { return coverLetter; }
    public String getResumeUrl() { return resumeUrl; }
    public ApplicationStatus getStatus() { return status; }
    public Instant getAppliedAt() { return appliedAt; }

    public void setStatus(ApplicationStatus status) { this.status = status; }
}
