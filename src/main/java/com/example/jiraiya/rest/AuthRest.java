package com.example.jiraiya.rest;

import com.example.jiraiya.wrapper.AuthRequest;
import com.example.jiraiya.wrapper.AuthResponse;
import com.example.jiraiya.wrapper.RegisterRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

/**
 * Hợp đồng REST API cho phân hệ Xác thực (/api/auth):
 * - Đăng nhập bằng mật khẩu BCrypt để nhận Bearer JWT Token
 * - Đăng ký tài khoản mới (tự động khóa vai trò ROLE_STUDENT)
 * - Truy xuất hồ sơ người dùng đang đăng nhập (/me)
 */
@Tag(name = "1. Authentication (Xác thực & Bảo mật)", description = "APIs cấp phát JWT token, đăng nhập và đăng ký người dùng")
public interface AuthRest {

    @PostMapping("/login")
    @Operation(summary = "Đăng nhập và nhận Bearer JWT Token", description = "Hỗ trợ tài khoản: student/student123, lecturer/lecturer123, admin/admin123")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Đăng nhập thành công, trả về JWT Token và thông tin user"),
            @ApiResponse(responseCode = "400", description = "Sai tài khoản hoặc mật khẩu")
    })
    ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request);

    @PostMapping("/register")
    @Operation(summary = "Đăng ký tài khoản Sinh viên / Giảng viên mới", description = "Tạo mới tài khoản và tự động sinh JWT token để đăng nhập ngay")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Đăng ký thành công"),
            @ApiResponse(responseCode = "400", description = "Tài khoản đã tồn tại hoặc dữ liệu không hợp lệ")
    })
    ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request);

    @GetMapping("/me")
    @Operation(summary = "Lấy thông tin người dùng đang đăng nhập", description = "Đọc dữ liệu từ SecurityContext hoặc Bearer Token")
    ResponseEntity<AuthResponse> getCurrentUser();

    @PutMapping("/avatar")
    @Operation(summary = "Cập nhật ảnh đại diện người dùng", description = "Lưu ảnh đại diện vào MySQL theo tài khoản đang đăng nhập")
    ResponseEntity<AuthResponse> updateAvatar(@RequestBody Map<String, String> request);
}
