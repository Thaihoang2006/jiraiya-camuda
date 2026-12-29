package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import java.io.Serializable;

@Schema(description = "Thông tin phản hồi đăng nhập thành công kèm JWT Token")
public class AuthResponse implements Serializable {

    @Schema(description = "JSON Web Token để xác thực các API tiếp theo")
    private String token;

    @Schema(description = "Loại Token", example = "Bearer")
    private String tokenType = "Bearer";

    @Schema(description = "Tên đăng nhập", example = "student")
    private String username;

    @Schema(description = "Vai trò hệ thống", example = "ROLE_STUDENT")
    private String role;

    @Schema(description = "Họ và tên người dùng", example = "Nguyễn Minh Anh")
    private String fullName;

    @Schema(description = "Mã số sinh viên hoặc mã giảng viên", example = "SV20260001")
    private String studentId;

    @Schema(description = "Khoa / Chuyên ngành", example = "Công nghệ phần mềm")
    private String department;

    @Schema(description = "Ảnh đại diện người dùng (Data URL hoặc URL ảnh)")
    private String avatar;

    public AuthResponse() {}

    public AuthResponse(String token, String username, String role, String fullName, String studentId, String department) {
        this.token = token;
        this.tokenType = "Bearer";
        this.username = username;
        this.role = role;
        this.fullName = fullName;
        this.studentId = studentId;
        this.department = department;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
}
