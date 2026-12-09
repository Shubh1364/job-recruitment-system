package com.recruitment.job;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/** Builds the dynamic WHERE clause for job search. Every filter is optional. */
public final class JobSpecifications {

    private JobSpecifications() {
    }

    public static Specification<Job> search(String keyword, String location, JobType jobType, Integer minSalary) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.<Boolean>get("active")));

            if (StringUtils.hasText(keyword)) {
                String pattern = "%" + keyword.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.<String>get("title")), pattern),
                        cb.like(cb.lower(root.<String>get("company")), pattern),
                        cb.like(cb.lower(root.<String>get("description")), pattern)));
            }
            if (StringUtils.hasText(location)) {
                String pattern = "%" + location.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.like(cb.lower(root.<String>get("location")), pattern));
            }
            if (jobType != null) {
                predicates.add(cb.equal(root.get("jobType"), jobType));
            }
            if (minSalary != null) {
                // Keep jobs whose highest offered salary reaches the requested minimum.
                predicates.add(cb.greaterThanOrEqualTo(root.<Integer>get("salaryMax"), minSalary));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
