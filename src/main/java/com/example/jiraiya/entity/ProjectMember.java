package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * Entity ProjectMember: Quản lý thành viên và vai trò trong từng nhóm dự án:
 * - LEADER: Nhóm trưởng (toàn quyền giao việc, duyệt hạn, quản lý thành viên)
 * - MEMBER: Thành viên (thực hiện công việc, báo tiến độ)
 * - OBSERVER: Quan sát viên / Giảng viên hướng dẫn
 */
@Entity
@Table(name = "PROJECT_MEMBERS")
public class ProjectMember implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @Column(name = "ID", nullable = false, length = 64)
    private String id;

    @Column(name = "PROJECT_ID", nullable = false, length = 64)
    private String projectId;

    @Column(name = "USERNAME", nullable = false, length = 100)
    private String username;

    @Column(name = "FULL_NAME")
    private String fullName;

    @Column(name = "STUDENT_ID", length = 50)
    private String studentId;

    @Column(name = "ROLE_IN_GROUP", length = 30)
    private String roleInGroup = "MEMBER"; // "LEADER", "MEMBER", "OBSERVER"

    @Column(name = "STATUS", length = 30)
    private String status = "ACTIVE"; // "ACTIVE", "PENDING", "DECLINED"

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "JOINED_AT")
    private Date joinedAt = new Date();

    public ProjectMember() {}

    public ProjectMember(String id, String projectId, String username, String fullName, String studentId, String roleInGroup) {
        this.id = id;
        this.projectId = projectId;
        this.username = username;
        this.fullName = fullName;
        this.studentId = studentId;
        this.roleInGroup = roleInGroup != null ? roleInGroup : "MEMBER";
        this.joinedAt = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getRoleInGroup() { return roleInGroup; }
    public void setRoleInGroup(String roleInGroup) { this.roleInGroup = roleInGroup; }

    public String getStatus() { return status != null ? status : "ACTIVE"; }
    public void setStatus(String status) { this.status = status; }

    public Date getJoinedAt() { return joinedAt; }
    public void setJoinedAt(Date joinedAt) { this.joinedAt = joinedAt; }
}
