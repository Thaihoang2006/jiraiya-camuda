package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Yêu cầu đăng ký tài khoản người dùng mới")
public class RegisterRequest implements Serializable {

    @NotBlank(message = "Tên đăng nhập không được rỗng")
    @Schema(description = "Tài khoản hoặc email người dùng", example = "thanhvien01@company.vn")
    private String username;

    @NotBlank(message = "Mật khẩu không được rỗng")
    @Schema(description = "Mật khẩu đăng nhập", example = "pass123456")
    private String password;

    @Schema(description = "Vai trò mặc định khi đăng ký (chỉ nhận quyền thành viên cơ bản; chủ dự án/thành viên được phân theo từng dự án)", example = "MEMBER")
    private String role = "STUDENT";

    @NotBlank(message = "Họ và tên không được rỗng")
    @Schema(description = "Họ và tên đầy đủ", example = "Lê Hoàng Nam")
    private String fullName;

    @Schema(description = "Mã thành viên / Mã nhân sự (tùy chọn)", example = "TV20260099")
    private String studentId;

    @Schema(description = "Phòng ban / Lĩnh vực / Nhóm chuyên môn", example = "Marketing / Thiết kế / Kỹ thuật")
    private String department;

    public RegisterRequest() {}

    public RegisterRequest(String username, String password, String role, String fullName, String studentId, String department) {
        this.username = username;
        this.password = password;
        this.role = role != null ? role : "STUDENT";
        this.fullName = fullName;
        this.studentId = studentId;
        this.department = department;
    }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
}
