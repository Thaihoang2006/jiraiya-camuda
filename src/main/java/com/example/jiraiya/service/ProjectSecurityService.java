package com.example.jiraiya.service;

import com.example.jiraiya.entity.Project;
import com.example.jiraiya.entity.ProjectMember;
import com.example.jiraiya.entity.TaskItem;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Service kiểm tra phân quyền động cấp độ nhóm (Group RBAC) cho Spring Security.
 * Hỗ trợ các biểu thức @PreAuthorize như:
 * - @projectSecurity.isLeader(#projectId, authentication)
 * - @projectSecurity.isMember(#projectId, authentication)
 * - @projectSecurity.canEditTask(#taskId, authentication)
 */
@Service("projectSecurity")
public class ProjectSecurityService {

    private static final Logger logger = LoggerFactory.getLogger(ProjectSecurityService.class);

    @Autowired
    @Lazy
    private TeamFlowService teamFlowService;

    /**
     * Kiểm tra quyền hệ thống ở cấp Authentication (ví dụ: ROLE_ADMIN, ROLE_LECTURER).
     */
    private boolean hasSystemRole(Authentication auth, String role) {
        if (auth == null || !auth.isAuthenticated()) return false;
        String fullRole = role.startsWith("ROLE_") ? role : "ROLE_" + role;
        for (GrantedAuthority ga : auth.getAuthorities()) {
            if (ga.getAuthority().equals(fullRole)) {
                return true;
            }
        }
        return false;
    }

    /**
     * So sánh tên đăng nhập lưu trong DB với tên đăng nhập hiện tại (hỗ trợ cả URL-encoded khi truyền qua path/query).
     */
    private boolean sameUser(String stored, String authName) {
        if (stored == null || authName == null) return false;
        String cleanStored = stored.trim();
        String cleanAuth = authName.trim();
        if (cleanStored.equalsIgnoreCase(cleanAuth)) return true;
        try {
            String decoded = URLDecoder.decode(cleanStored, StandardCharsets.UTF_8);
            return decoded.trim().equalsIgnoreCase(cleanAuth);
        } catch (Exception ex) {
            return false;
        }
    }

    /**
     * Kiểm tra user hiện tại có phải là Nhóm trưởng (Leader) của dự án hoặc Admin hệ thống hay không
     */
    public boolean isLeader(String projectId, Authentication auth) {
        if (auth == null) return false;
        if (hasSystemRole(auth, "ADMIN")) return true;

        String username = auth.getName();
        Project p = teamFlowService.getProjectById(projectId);
        if (p != null && sameUser(p.getLeaderUsername(), username)) {
            return true;
        }

        List<ProjectMember> members = teamFlowService.getMembersByProjectId(projectId);
        for (ProjectMember m : members) {
            if (sameUser(m.getUsername(), username)
                    && "LEADER".equalsIgnoreCase(m.getRoleInGroup())
                    && !"PENDING".equalsIgnoreCase(m.getStatus())) {
                return true;
            }
        }
        return false;
    }

    /**
     * Kiểm tra user hiện tại có phải là Phó dự án (DEPUTY) đang hoạt động trong nhóm hay không
     */
    public boolean isDeputy(String projectId, Authentication auth) {
        if (auth == null || projectId == null) return false;
        String username = auth.getName();
        List<ProjectMember> members = teamFlowService.getMembersByProjectId(projectId);
        for (ProjectMember m : members) {
            if (sameUser(m.getUsername(), username)
                    && "DEPUTY".equalsIgnoreCase(m.getRoleInGroup())
                    && !"PENDING".equalsIgnoreCase(m.getStatus())) {
                return true;
            }
        }
        return false;
    }

    /**
     * Kiểm tra user hiện tại là Chủ dự án (LEADER), Phó dự án (DEPUTY) hoặc Admin hệ thống
     */
    public boolean isManager(String projectId, Authentication auth) {
        return isLeader(projectId, auth) || isDeputy(projectId, auth);
    }

    /**
     * Kiểm tra user hiện tại có phải là thành viên nhóm (Leader, Deputy, Member), Giảng viên hoặc Admin hay không
     */
    public boolean isMember(String projectId, Authentication auth) {
        if (auth == null) return false;
        if (hasSystemRole(auth, "ADMIN") || hasSystemRole(auth, "LECTURER")) return true;

        String username = auth.getName();
        Project p = teamFlowService.getProjectById(projectId);
        if (p != null && sameUser(p.getLeaderUsername(), username)) {
            return true;
        }

        List<ProjectMember> members = teamFlowService.getMembersByProjectId(projectId);
        for (ProjectMember m : members) {
            if (sameUser(m.getUsername(), username) && !"PENDING".equalsIgnoreCase(m.getStatus())) {
                return true;
            }
        }
        return false;
    }

    /**
     * Kiểm tra quyền sửa nhiệm vụ: Chủ/Phó dự án, người được giao việc (Assignee) hoặc Admin
     */
    public boolean canEditTask(String taskId, Authentication auth) {
        if (auth == null) return false;
        if (hasSystemRole(auth, "ADMIN")) return true;

        TaskItem task = teamFlowService.getTaskById(taskId);
        if (task == null) return false;

        String username = auth.getName();
        // Chủ dự án và Phó dự án có quyền sửa toàn bộ công việc
        if (isManager(task.getProjectId(), auth)) {
            return true;
        }

        // Thành viên được giao nhiệm vụ có quyền cập nhật link nguồn, tiến độ, checklist
        if (sameUser(task.getAssignedTo(), username) || sameUser(task.getAssignedBy(), username)) {
            return true;
        }

        return false;
    }

    /**
     * Kiểm tra quyền xóa nhiệm vụ: chỉ Chủ dự án, Phó dự án hoặc Admin
     */
    public boolean canDeleteTask(String taskId, Authentication auth) {
        if (auth == null) return false;
        if (hasSystemRole(auth, "ADMIN")) return true;

        TaskItem task = teamFlowService.getTaskById(taskId);
        if (task == null) return false;

        return isManager(task.getProjectId(), auth);
    }

    /**
     * Kiểm tra quyền xem chi tiết nhiệm vụ (Thành viên dự án, người được giao, người giao, giảng viên hoặc admin)
     */
    public boolean canViewTask(String taskId, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) return false;
        if (hasSystemRole(auth, "ADMIN") || hasSystemRole(auth, "LECTURER")) return true;

        TaskItem task = teamFlowService.getTaskById(taskId);
        if (task == null) return false;

        String username = auth.getName();
        return isMember(task.getProjectId(), auth)
                || sameUser(task.getAssignedTo(), username)
                || sameUser(task.getAssignedBy(), username);
    }
}
