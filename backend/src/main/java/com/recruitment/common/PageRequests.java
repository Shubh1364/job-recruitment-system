package com.recruitment.common;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/** Builds safe {@link Pageable} instances from raw query parameters. */
public final class PageRequests {

    private static final int MAX_PAGE_SIZE = 50;

    private PageRequests() {
    }

    /** Newest records first. Clients cannot choose the sort field, so invalid sorts are impossible. */
    public static Pageable newestFirst(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        return PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
    }
}
