package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.Sprint;
import com.example.jiraiya.rest.SprintRest;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.SprintWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller quản lý Chu kỳ (Sprint): tạo, sửa trạng thái/lịch và lọc theo dự án được phép truy cập.
 */
@RestController
@RequestMapping("/api/sprints")
@CrossOrigin(origins = "*", maxAge = 3600)
public class SprintRestImpl implements SprintRest {

    @Autowired
    private TeamFlowService teamFlowService;

    /**
     * Lấy danh sách chu kỳ; lọc theo dự án hợp lệ đối với tài khoản sinh viên (chống lộ dữ liệu nhóm khác).
     */
    @Override
    public ResponseEntity<List<Sprint>> getSprints(String projectId) {
        List<Sprint> list = teamFlowService.getSprints(projectId);
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            boolean isPrivileged = auth.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()) || "ROLE_LECTURER".equals(a.getAuthority()));
            if (!isPrivileged) {
                java.util.Set<String> allowedProjectIds = teamFlowService.getProjectsForUser(auth.getName(), "ROLE_STUDENT")
                        .stream().map(com.example.jiraiya.entity.Project::getId)
                        .collect(java.util.stream.Collectors.toSet());
                list = list.stream()
                        .filter(s -> allowedProjectIds.contains(s.getProjectId()))
                        .collect(java.util.stream.Collectors.toList());
            }
        }
        return ResponseEntity.ok(list);
    }

    @Override
    public ResponseEntity<Sprint> getSprintById(String id) {
        Sprint sprint = teamFlowService.getSprintById(id);
        if (sprint == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(sprint);
    }

    /**
     * Tạo chu kỳ mới cho dự án (kiểm tra ngày bắt đầu >= hôm nay và ngày kết thúc >= ngày bắt đầu).
     */
    @Override
    public ResponseEntity<Sprint> createSprint(SprintWrapper wrapper) {
        Sprint created = teamFlowService.createSprint(wrapper);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * Cập nhật chu kỳ (tên, mục tiêu, ngày hoặc chuyển trạng thái Bắt đầu ACTIVE / Hoàn thành COMPLETED).
     */
    @Override
    public ResponseEntity<Sprint> updateSprint(String id, SprintWrapper wrapper) {
        return ResponseEntity.ok(teamFlowService.updateSprint(id, wrapper));
    }

    /**
     * Xóa chu kỳ khỏi dự án.
     */
    @Override
    public ResponseEntity<Void> deleteSprint(String id) {
        boolean deleted = teamFlowService.deleteSprint(id);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}
