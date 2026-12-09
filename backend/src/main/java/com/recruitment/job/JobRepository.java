package com.recruitment.job;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    // Fetching "postedBy" up front avoids one extra query per row when mapping to responses.
    @Override
    @EntityGraph(attributePaths = "postedBy")
    Page<Job> findAll(Specification<Job> specification, Pageable pageable);

    @EntityGraph(attributePaths = "postedBy")
    Page<Job> findByPostedById(Long postedById, Pageable pageable);
}
