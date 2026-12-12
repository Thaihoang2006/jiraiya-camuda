package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.Repository;
import com.example.jiraiya.rest.RepositoryRest;
import com.example.jiraiya.service.TeamFlowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller REST quản lý Tài nguyên & Liên kết (/api/repositories):
 * Kiểm tra URL hợp lệ và lọc danh sách tài nguyên theo quyền thành viên dự án để tránh lộ dữ liệu chéo nhóm.
 */
@RestController
@RequestMapping("/api/repositories")
@CrossOrigin(origins = "*", maxAge = 3600)
public class RepositoryRestImpl implements RepositoryRest {

    @Autowired
    private TeamFlowService teamFlowService;

    /**
     * Lấy danh sách tài nguyên; sinh viên chỉ xem được tài nguyên thuộc dự án mình đã tham gia.
     */
    @Override
    public ResponseEntity<List<Repository>> getRepositories(String projectId) {
        List<Repository> list = teamFlowService.getRepositories(projectId);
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
                        .filter(r -> allowedProjectIds.contains(r.getProjectId()))
                        .collect(java.util.stream.Collectors.toList());
            }
        }
        return ResponseEntity.ok(list);
    }

    @Override
    public ResponseEntity<Repository> getRepositoryById(String id) {
        Repository repo = teamFlowService.getRepositoryById(id);
        if (repo == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(repo);
    }

    /**
     * Tạo liên kết tài nguyên mới sau khi chuẩn hóa và kiểm tra URL hợp lệ (http/https có host rõ ràng).
     */
    @Override
    public ResponseEntity<Repository> createRepository(Repository repo) {
        if (repo != null) {
            repo.setCloneUrl(teamFlowService.validateRepositoryUrl(repo.getCloneUrl(), true));
        }
        Repository created = teamFlowService.createRepository(repo);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * Cập nhật tên, nền tảng, nhãn hoặc URL của tài nguyên.
     */
    @Override
    public ResponseEntity<Repository> updateRepository(String id, Repository repo) {
        Repository updated = teamFlowService.updateRepository(id, repo);
        return ResponseEntity.ok(updated);
    }

    /**
     * Gỡ liên kết tài nguyên khỏi dự án.
     */
    @Override
    public ResponseEntity<Void> deleteRepository(String id) {
        boolean deleted = teamFlowService.deleteRepository(id);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}
