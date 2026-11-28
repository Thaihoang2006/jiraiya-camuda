package com.example.demo.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Yêu cầu đăng ký tài khoản người dùng mới")
public class RegisterRequest implements Serializable {

    @NotBlank(message = "Tên đăng nhập không được rỗng")
    @Schema(description = "Tài khoản hoặc email sinh viên", example = "sinhvien01@sv.edu.vn")
    private String username;

    @NotBlank(message = "Mật khẩu không được rỗng")
    @Schema(description = "Mật khẩu đăng nhập", example = "pass123456")
    private String password;

    @Schema(description = "Vai trò người dùng (STUDENT hoặc LECTURER)", example = "STUDENT")
    private String role = "STUDENT";

    @NotBlank(message = "Họ và tên không được rỗng")
    @Schema(description = "Họ và tên đầy đủ", example = "Lê Hoàng Nam")
    private String fullName;

    @Schema(description = "Mã sinh viên", example = "SV20260099")
    private String studentId;

    @Schema(description = "Khoa / Chuyên ngành", example = "Hệ thống thông tin")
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
