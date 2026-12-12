package com.example.jiraiya.rest;

import com.example.jiraiya.entity.Sprint;
import com.example.jiraiya.wrapper.SprintWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Hợp đồng REST API quản lý Chu kỳ phát triển Sprint (/api/sprints):
 * Hỗ trợ xem danh sách chu kỳ theo dự án, tạo mới, bắt đầu/đóng chu kỳ và xóa Sprint.
 */
@Tag(name = "7. Scrum & Sprint Management", description = "APIs quản lý chu kỳ phát triển Sprint theo chuẩn Agile/Scrum")
@SecurityRequirement(name = "bearerAuth")
public interface SprintRest {

    @GetMapping
    @Operation(summary = "Lấy danh sách Sprints theo dự án")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<List<Sprint>> getSprints(
            @Parameter(description = "Mã dự án (nếu không truyền sẽ lấy tất cả)") @RequestParam(required = false) String projectId);

    @GetMapping("/{id}")
    @Operation(summary = "Lấy chi tiết Sprint theo mã ID")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<Sprint> getSprintById(@PathVariable String id);

    @PostMapping
    @Operation(summary = "Tạo mới một Sprint")
    @PreAuthorize("@projectSecurity.isManager(#wrapper.projectId, authentication) or hasRole('ADMIN')")
    ResponseEntity<Sprint> createSprint(@Valid @RequestBody SprintWrapper wrapper);

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin Sprint")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<Sprint> updateSprint(@PathVariable String id, @RequestBody SprintWrapper wrapper);

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa một Sprint")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<Void> deleteSprint(@PathVariable String id);
}
