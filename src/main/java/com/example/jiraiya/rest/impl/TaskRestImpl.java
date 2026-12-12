package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.TaskItem;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.rest.TaskRest;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.TaskWrapper;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;


/**
 * Controller quản lý Công việc / Issue (CRUD và lọc danh sách theo dự án người dùng tham gia).
 */
@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*", maxAge = 3600)
public class TaskRestImpl implements TaskRest {

    @Autowired
    private TeamFlowService teamFlowService;

    @Autowired
    private com.example.jiraiya.service.ProjectSecurityService projectSecurityService;

    /**
     * Lấy danh sách công việc (chặn IDOR: sinh viên chỉ thấy việc thuộc các dự án mình đã tham gia).
     */
    @Override
    @GetMapping
    public ResponseEntity<List<TaskItem>> getTasks(
            @RequestParam(required = false) String projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String assignedTo) {
        List<TaskItem> tasks = teamFlowService.getTasks(projectId, status, assignedTo);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            boolean isPrivileged = auth.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()) || "ROLE_LECTURER".equals(a.getAuthority()));
            if (!isPrivileged) {
                java.util.Set<String> allowedProjectIds = teamFlowService.getProjectsForUser(auth.getName(), "ROLE_STUDENT")
                        .stream().map(com.example.jiraiya.entity.Project::getId)
                        .collect(java.util.stream.Collectors.toSet());
                tasks = tasks.stream()
                        .filter(t -> allowedProjectIds.contains(t.getProjectId()))
                        .collect(java.util.stream.Collectors.toList());
            }
        }
        return ResponseEntity.ok(tasks);
    }

    @Override
    @GetMapping("/{id}")
    public ResponseEntity<TaskItem> getTaskById(@PathVariable String id) {
        TaskItem task = teamFlowService.getTaskById(id);
        if (task == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + id);
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !projectSecurityService.canViewTask(id, auth)) {
            throw new org.springframework.security.access.AccessDeniedException("Bạn không có quyền xem công việc của dự án khác!");
        }
        return ResponseEntity.ok(task);
    }

    @Override
    @PostMapping
    public ResponseEntity<TaskItem> createTask(@Valid @RequestBody TaskWrapper wrapper) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth != null ? auth.getName() : "student";

        TaskItem created = teamFlowService.createTask(wrapper, currentUsername);
        return ResponseEntity.ok(created);
    }

    @Override
    @PutMapping("/{id}")
    public ResponseEntity<TaskItem> updateTask(@PathVariable String id, @RequestBody TaskWrapper wrapper) {
        TaskItem updated = teamFlowService.updateTask(id, wrapper);
        return ResponseEntity.ok(updated);
    }

    @Override
    @PatchMapping("/{id}/status")
    public ResponseEntity<TaskItem> updateTaskStatus(
            @PathVariable String id,
            @RequestParam String status) {
        TaskItem updated = teamFlowService.updateTaskStatus(id, status);
        return ResponseEntity.ok(updated);
    }

    @Override
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTask(@PathVariable String id) {
        boolean deleted = teamFlowService.deleteTask(id);
        if (!deleted) {
            throw new BusinessException("Không tìm thấy nhiệm vụ cần xóa với mã: " + id);
        }
        return ResponseEntity.ok("Xóa nhiệm vụ thành công!");
    }
}
