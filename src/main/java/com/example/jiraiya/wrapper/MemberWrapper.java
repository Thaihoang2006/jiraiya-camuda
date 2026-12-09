package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Dữ liệu thêm hoặc phân quyền thành viên trong nhóm đồ án")
public class MemberWrapper implements Serializable {

    @NotBlank(message = "Tài khoản thành viên không được để trống")
    @Schema(description = "Tài khoản hoặc email của thành viên", example = "student")
    private String username;

    @Schema(description = "Họ và tên thành viên", example = "Nguyễn Minh Anh")
    private String fullName;

    @Schema(description = "Mã số sinh viên", example = "SV20260001")
    private String studentId;

    @NotBlank(message = "Vai trò trong nhóm không được để trống")
    @Schema(description = "Vai trò: LEADER (Nhóm trưởng) hoặc MEMBER (Thành viên)", example = "MEMBER")
    private String roleInGroup;

    @Schema(description = "Trạng thái thành viên: ACTIVE hoặc PENDING", example = "PENDING")
    private String status;

    public MemberWrapper() {}

    public MemberWrapper(String username, String fullName, String studentId, String roleInGroup) {
        this.username = username;
        this.fullName = fullName;
        this.studentId = studentId;
        this.roleInGroup = roleInGroup;
    }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getRoleInGroup() { return roleInGroup; }
    public void setRoleInGroup(String roleInGroup) { this.roleInGroup = roleInGroup; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
