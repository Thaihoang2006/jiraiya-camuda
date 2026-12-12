package com.example.jiraiya.rest;

import com.example.jiraiya.entity.TaskItem;
import com.example.jiraiya.wrapper.TaskWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Hợp đồng REST API quản lý Công việc (/api/tasks):
 * Bao gồm lọc task theo dự án/người phụ trách, xem chi tiết có kiểm soát quyền xem,
 * giao việc mới, cập nhật nội dung/link nguồn và chuyển trạng thái 5 bước.
 */
@Tag(name = "3. Tasks & Checklist (Nhiệm vụ & Phân công)", description = "REST APIs giao việc, cập nhật tiến độ, trạng thái và checklist việc nhỏ")
@SecurityRequirement(name = "bearerAuth")
public interface TaskRest {

    @GetMapping
    @Operation(summary = "Lấy danh sách nhiệm vụ (hỗ trợ lọc theo dự án, trạng thái, người phụ trách)")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<List<TaskItem>> getTasks(
            @Parameter(description = "Mã dự án (ví dụ PRJ-01)") @RequestParam(required = false) String projectId,
            @Parameter(description = "Trạng thái (TODO, DOING, DONE, BLOCKED)") @RequestParam(required = false) String status,
            @Parameter(description = "Tên hoặc tài khoản người phụ trách") @RequestParam(required = false) String assignedTo);

    @GetMapping("/{id}")
    @Operation(summary = "Xem chi tiết một nhiệm vụ theo mã ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Tìm thấy nhiệm vụ"),
            @ApiResponse(responseCode = "404", description = "Không tìm thấy nhiệm vụ")
    })
    ResponseEntity<TaskItem> getTaskById(@PathVariable String id);

    @PostMapping
    @Operation(summary = "Tạo và giao nhiệm vụ mới",
               description = "Nhóm trưởng phân công công việc cho thành viên, hoặc sinh viên tự tạo nhiệm vụ.")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<TaskItem> createTask(@Valid @RequestBody TaskWrapper wrapper);

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin chi tiết nhiệm vụ",
               description = "Nhóm trưởng hoặc thành viên được giao nhiệm vụ này có quyền cập nhật.")
    @PreAuthorize("@projectSecurity.canEditTask(#id, authentication)")
    ResponseEntity<TaskItem> updateTask(@PathVariable String id, @RequestBody TaskWrapper wrapper);

    @PatchMapping("/{id}/status")
    @Operation(summary = "Cập nhật nhanh trạng thái nhiệm vụ (TODO, DOING, DONE, BLOCKED)",
               description = "Thành viên phụ trách có thể đánh dấu Hoàn thành hoặc Báo bị chặn (BLOCKED).")
    @PreAuthorize("@projectSecurity.canEditTask(#id, authentication)")
    ResponseEntity<TaskItem> updateTaskStatus(
            @PathVariable String id,
            @Parameter(description = "Trạng thái mới: TODO, DOING, DONE, BLOCKED") @RequestParam String status);

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa nhiệm vụ",
               description = "Chỉ Chủ dự án, Phó dự án hoặc Quản trị viên mới có quyền xóa nhiệm vụ.")
    @PreAuthorize("@projectSecurity.canDeleteTask(#id, authentication)")
    ResponseEntity<String> deleteTask(@PathVariable String id);
}
