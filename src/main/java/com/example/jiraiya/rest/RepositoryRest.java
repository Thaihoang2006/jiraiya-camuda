package com.example.jiraiya.rest;

import com.example.jiraiya.entity.Repository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Hợp đồng REST API quản lý Tài nguyên & Liên kết ngoài (/api/repositories):
 * Lưu trữ liên kết Google Drive, Figma, Notion, GitHub/GitLab gắn với từng dự án.
 */
@Tag(name = "8. Source Code & Git Repositories", description = "APIs quản lý kho mã nguồn phần mềm kết nối dự án và issues")
@SecurityRequirement(name = "bearerAuth")
public interface RepositoryRest {

    @GetMapping
    @Operation(summary = "Lấy danh sách kho mã nguồn theo dự án")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<List<Repository>> getRepositories(
            @Parameter(description = "Mã dự án (nếu không truyền sẽ lấy tất cả)") @RequestParam(required = false) String projectId);

    @GetMapping("/{id}")
    @Operation(summary = "Lấy chi tiết kho mã nguồn theo ID")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<Repository> getRepositoryById(@PathVariable String id);

    @PostMapping
    @Operation(summary = "Tạo hoặc liên kết tài nguyên mới")
    @PreAuthorize("@projectSecurity.isManager(#repo.projectId, authentication) or hasRole('ADMIN')")
    ResponseEntity<Repository> createRepository(@RequestBody Repository repo);

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin hoặc URL kho mã nguồn")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<Repository> updateRepository(@PathVariable String id, @RequestBody Repository repo);

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa liên kết kho mã nguồn")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<Void> deleteRepository(@PathVariable String id);
}
