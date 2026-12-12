package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.Project;
import com.example.jiraiya.entity.ProjectMember;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.rest.ProjectRest;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.MemberWrapper;
import com.example.jiraiya.wrapper.ProjectWrapper;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller quản lý Dự án / Đồ án nhóm (Projects) và Thành viên nhóm (Project Members).
 * Thực thi kiểm tra phân quyền nhóm: Nhóm trưởng (Leader), Thành viên (Member), Giảng viên và Quản trị viên.
 */
@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ProjectRestImpl implements ProjectRest {

    private static final Logger logger = LoggerFactory.getLogger(ProjectRestImpl.class);

    @Autowired
    private TeamFlowService teamFlowService;

    @Autowired
    private com.example.jiraiya.service.ProjectSecurityService projectSecurityService;

    /**
     * Lấy danh sách dự án của user hiện tại (chủ dự án hoặc đã chấp nhận lời mời tham gia).
     */
    @Override
    @GetMapping
    public ResponseEntity<List<Project>> getMyProjects() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : "student";
        String role = "ROLE_STUDENT";
        if (auth != null) {
            for (GrantedAuthority ga : auth.getAuthorities()) {
                role = ga.getAuthority();
                break;
            }
        }

        List<Project> list = teamFlowService.getProjectsForUser(username, role);
        return ResponseEntity.ok(list);
    }

    /**
     * Xem chi tiết dự án; chỉ thành viên đã đồng ý tham gia, giảng viên hoặc Admin mới được truy cập.
     */
    @Override
    @GetMapping("/{id}")
    public ResponseEntity<Project> getProjectById(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !projectSecurityService.isMember(id, auth)) {
            throw new org.springframework.security.access.AccessDeniedException("Bạn không có quyền truy cập dự án này!");
        }
        Project project = teamFlowService.getProjectById(id);
        if (project == null) {
            throw new BusinessException("Không tìm thấy đồ án với mã: " + id);
        }
        return ResponseEntity.ok(project);
    }

    /**
     * Tạo dự án mới; người tạo được gắn mặc định làm Chủ dự án (LEADER).
     */
    @Override
    @PostMapping
    public ResponseEntity<Project> createProject(@Valid @RequestBody ProjectWrapper wrapper) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth != null ? auth.getName() : "student";
        String currentFullName = currentUsername;

        Project created = teamFlowService.createProject(wrapper, currentUsername, currentFullName);
        return ResponseEntity.ok(created);
    }

    /**
     * Cập nhật tên, mã, lĩnh vực hoặc mô tả dự án (kiểm tra quyền LEADER tại ProjectRest).
     */
    @Override
    @PutMapping("/{id}")
    public ResponseEntity<Project> updateProject(@PathVariable String id, @RequestBody ProjectWrapper wrapper) {
        Project updated = teamFlowService.updateProject(id, wrapper);
        return ResponseEntity.ok(updated);
    }

    /**
     * Xóa dự án cùng dữ liệu liên quan khỏi hệ thống.
     */
    @Override
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProject(@PathVariable String id) {
        boolean deleted = teamFlowService.deleteProject(id);
        if (!deleted) {
            throw new BusinessException("Không tìm thấy đồ án cần xóa với mã: " + id);
        }
        return ResponseEntity.ok("Xóa đồ án thành công!");
    }

    // ==========================================
    // THÀNH VIÊN VÀ PHÂN QUYỀN TRONG NHÓM
    // ==========================================

    @Override
    @GetMapping("/{id}/members")
    public ResponseEntity<List<ProjectMember>> getProjectMembers(@PathVariable String id) {
        List<ProjectMember> members = teamFlowService.getMembersByProjectId(id);
        return ResponseEntity.ok(members);
    }

    /**
     * Mời hoặc thêm thành viên mới vào dự án (chỉ Chủ/Phó dự án).
     */
    @Override
    @PostMapping("/{id}/members")
    public ResponseEntity<ProjectMember> addMember(@PathVariable String id, @Valid @RequestBody MemberWrapper wrapper) {
        ProjectMember member = teamFlowService.addMember(id, wrapper);
        return ResponseEntity.ok(member);
    }

    /**
     * Cấp hoặc thu hồi vai trò Phó dự án (DEPUTY) / chuyển quyền Chủ dự án (LEADER).
     */
    @Override
    @PutMapping("/{id}/members/{memberId}/role")
    public ResponseEntity<ProjectMember> updateMemberRole(
            @PathVariable String id,
            @PathVariable String memberId,
            @RequestParam String role) {
        ProjectMember updated = teamFlowService.updateMemberRole(id, memberId, role);
        return ResponseEntity.ok(updated);
    }

    @Override
    @DeleteMapping("/{id}/members/{memberId}")
    public ResponseEntity<String> removeMember(@PathVariable String id, @PathVariable String memberId) {
        boolean removed = teamFlowService.removeMember(id, memberId);
        if (!removed) {
            throw new BusinessException("Không tìm thấy thành viên để xóa khỏi nhóm!");
        }
        return ResponseEntity.ok("Đã xóa thành viên khỏi nhóm thành công!");
    }

    /**
     * Lấy danh sách lời mời tham gia dự án đang chờ xác nhận (PENDING) của người dùng hiện tại.
     */
    @Override
    @GetMapping("/invitations")
    public ResponseEntity<List<Map<String, Object>>> getPendingInvitations(Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(teamFlowService.getPendingInvitationsForUser(username));
    }

    /**
     * Thành viên xác nhận Đồng ý (accept=true -> ACTIVE) hoặc Từ chối (accept=false -> xóa lời mời).
     */
    @Override
    @PostMapping("/{id}/members/{memberId}/respond")
    public ResponseEntity<Map<String, Object>> respondToInvitation(
            @PathVariable String id,
            @PathVariable String memberId,
            @RequestParam boolean accept,
            Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(teamFlowService.respondToInvitation(id, memberId, username, accept));
    }
}
