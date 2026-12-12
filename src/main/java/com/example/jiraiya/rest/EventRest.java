package com.example.jiraiya.rest;

import com.example.jiraiya.entity.ProjectEvent;
import com.example.jiraiya.wrapper.EventWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Hợp đồng REST API quản lý Sự kiện, Lịch họp & Deadline (/api/events).
 */
@Tag(name = "4. Calendar & Events (Lịch học & Deadline)", description = "REST APIs theo dõi lịch học, cuộc họp nhóm và hạn chót nộp bài")
@SecurityRequirement(name = "bearerAuth")
public interface EventRest {

    @GetMapping
    @Operation(summary = "Lấy danh sách sự kiện, hạn chót (Deadline) và lịch họp nhóm")
    ResponseEntity<List<ProjectEvent>> getEvents(@RequestParam(required = false) String projectId);

    @PostMapping
    @Operation(summary = "Thêm sự kiện, lịch họp hoặc hạn chót nộp bài mới")
    @PreAuthorize("hasRole('STUDENT') or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<ProjectEvent> createEvent(@Valid @RequestBody EventWrapper wrapper);

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa sự kiện / deadline theo mã ID")
    @PreAuthorize("hasRole('STUDENT') or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<String> deleteEvent(@PathVariable String id);
}
