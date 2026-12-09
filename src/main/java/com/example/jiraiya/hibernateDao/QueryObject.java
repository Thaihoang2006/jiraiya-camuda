package com.example.jiraiya.hibernateDao;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;


public class QueryObject {

    private int page = 0;              // Trang hiện tại (bắt đầu từ 0)
    private int pageSize = 10;         // Số phần tử trên mỗi trang (size)
    private String sortBy = "id";      // Thuộc tính cần sắp xếp
    private String sortDirection = "ASC"; // Hướng sắp xếp: "ASC" hoặc "DESC"
    private String keyword;            // Từ khóa tìm kiếm (tùy chọn)

    public QueryObject() {
    }

    public QueryObject(int page, int pageSize) {
        this.page = Math.max(0, page);
        this.pageSize = pageSize > 0 ? pageSize : 10;
    }

    public QueryObject(int page, int pageSize, String sortBy, String sortDirection) {
        this(page, pageSize);
        if (sortBy != null && !sortBy.isBlank()) {
            this.sortBy = sortBy;
        }
        if (sortDirection != null && !sortDirection.isBlank()) {
            this.sortDirection = sortDirection.toUpperCase();
        }
    }


    public Sort toSort() {
        if (sortBy == null || sortBy.isBlank()) {
            return Sort.unsorted();
        }
        return "DESC".equalsIgnoreCase(sortDirection)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
    }


    public Pageable toPageable() {
        return PageRequest.of(page, pageSize, toSort());
    }

    // Getters & Setters
    public int getPage() {
        return page;
    }

    public void setPage(int page) {
        this.page = Math.max(0, page);
    }

    public int getPageSize() {
        return pageSize;
    }

    public void setPageSize(int pageSize) {
        this.pageSize = pageSize > 0 ? pageSize : 10;
    }

    public String getSortBy() {
        return sortBy;
    }

    public void setSortBy(String sortBy) {
        this.sortBy = sortBy;
    }

    public String getSortDirection() {
        return sortDirection;
    }

    public void setSortDirection(String sortDirection) {
        this.sortDirection = sortDirection;
    }

    public String getKeyword() {
        return keyword;
    }

    public void setKeyword(String keyword) {
        this.keyword = keyword;
    }
}
