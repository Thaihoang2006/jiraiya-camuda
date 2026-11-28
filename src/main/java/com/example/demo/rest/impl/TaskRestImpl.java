package com.example.demo.rest.impl;

import com.example.demo.entity.TaskItem;
import com.example.demo.exception.BusinessException;
import com.example.demo.rest.TaskRest;
import com.example.demo.service.TeamFlowService;
import com.example.demo.wrapper.TaskWrapper;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*", maxAge = 3600)
public class TaskRestImpl implements TaskRest {

    @Autowired
    private TeamFlowService teamFlowService;

    @Override
    @GetMapping
    public ResponseEntity<List<TaskItem>> getTasks(
            @RequestParam(required = false) String projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String assignedTo) {
        List<TaskItem> tasks = teamFlowService.getTasks(projectId, status, assignedTo);
        return ResponseEntity.ok(tasks);
    }

    @Override
    @GetMapping("/{id}")
    public ResponseEntity<TaskItem> getTaskById(@PathVariable String id) {
        TaskItem task = teamFlowService.getTaskById(id);
        if (task == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + id);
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
