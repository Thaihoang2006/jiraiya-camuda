package com.example.jiraiya.rest.impl;

import com.example.jiraiya.config.JwtTokenProvider;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.rest.AuthRest;
import com.example.jiraiya.service.CustomUserDetailsService;
import com.example.jiraiya.service.EmailService;
import com.example.jiraiya.wrapper.AuthRequest;
import com.example.jiraiya.wrapper.AuthResponse;
import com.example.jiraiya.wrapper.RegisterRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controller phục vụ xác thực bảo mật hệ thống:
 * - Đăng nhập tài khoản (cấp JWT Token)
 * - Đăng ký tài khoản mới (Sinh viên / Giảng viên)
 * - Lấy thông tin tài khoản hiện hành (Me)
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthRestImpl implements AuthRest {

    private static final Logger logger = LoggerFactory.getLogger(AuthRestImpl.class);

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired(required = false)
    private EmailService emailService;

    /**
     * Xác thực tên đăng nhập + mật khẩu BCrypt và trả về JWT Token cùng thông tin hồ sơ.
     */
    @Override
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        String username = request.getUsername().trim();
        CustomUserDetailsService.UserInfo info = userDetailsService.findUserInfo(username);

        if (info == null || !passwordEncoder.matches(request.getPassword(), info.getPasswordHash())) {
            throw new ValidationException("Tên đăng nhập hoặc mật khẩu không chính xác!");
        }

        String token = jwtTokenProvider.generateToken(info.getUsername(), info.getRole(), info.getFullName(), info.getStudentId());
        logger.info("Người dùng '{}' đăng nhập thành công với vai trò '{}'", username, info.getRole());

        AuthResponse response = new AuthResponse(
                token,
                info.getUsername(),
                info.getRole(),
                info.getFullName(),
                info.getStudentId(),
                info.getDepartment()
        );
        response.setAvatar(info.getAvatarUrl());
        return ResponseEntity.ok(response);
    }

    /**
     * Đăng ký tài khoản mới (luôn khóa vai trò về ROLE_STUDENT để chống tự nâng quyền ADMIN).
     */
    @Override
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        String username = request.getUsername().trim();
        if (userDetailsService.userExists(username)) {
            throw new ValidationException("Tài khoản '" + username + "' đã tồn tại trong hệ thống!");
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());
        // Luôn gán quyền mặc định ROLE_STUDENT khi tự đăng ký (chống leo thang đặc quyền ROLE_ADMIN qua payload)
        String role = "ROLE_STUDENT";

        userDetailsService.registerUser(
                username,
                encodedPassword,
                role,
                request.getFullName(),
                request.getStudentId(),
                request.getDepartment()
        );

        if (emailService != null) {
            emailService.sendWelcomeEmail(username, request.getFullName());
        }

        String token = jwtTokenProvider.generateToken(username, role, request.getFullName(), request.getStudentId());
        logger.info("Đăng ký thành công tài khoản mới: {} với vai trò {}", username, role);

        AuthResponse response = new AuthResponse(
                token,
                username,
                role,
                request.getFullName(),
                request.getStudentId(),
                request.getDepartment()
        );
        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/me")
    public ResponseEntity<AuthResponse> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new ValidationException("Người dùng chưa đăng nhập!");
        }

        String username = auth.getName();
        CustomUserDetailsService.UserInfo info = userDetailsService.findUserInfo(username);
        String role = "ROLE_STUDENT";
        for (GrantedAuthority ga : auth.getAuthorities()) {
            role = ga.getAuthority();
            break;
        }

        AuthResponse response = new AuthResponse(
                "",
                username,
                role,
                info != null ? info.getFullName() : username,
                info != null ? info.getStudentId() : "",
                info != null ? info.getDepartment() : ""
        );
        response.setAvatar(info != null ? info.getAvatarUrl() : null);
        return ResponseEntity.ok(response);
    }

    @Override
    @PutMapping("/avatar")
    public ResponseEntity<AuthResponse> updateAvatar(@RequestBody Map<String, String> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new ValidationException("Người dùng chưa đăng nhập!");
        }

        String avatar = request != null ? request.get("avatar") : null;
        if (avatar != null && !avatar.trim().isEmpty()) {
            String trimmed = avatar.trim();
            if (trimmed.length() > 500_000) {
                throw new ValidationException("Dung lượng ảnh đại diện quá lớn!");
            }
            boolean validScheme = trimmed.startsWith("data:image/")
                    || trimmed.startsWith("https://")
                    || trimmed.startsWith("http://");
            if (!validScheme) {
                throw new ValidationException("Định dạng ảnh đại diện không hợp lệ!");
            }
            avatar = trimmed;
        } else {
            avatar = null;
        }

        String username = auth.getName();
        CustomUserDetailsService.UserInfo info = userDetailsService.updateUserAvatar(username, avatar);
        String role = "ROLE_STUDENT";
        for (GrantedAuthority ga : auth.getAuthorities()) {
            role = ga.getAuthority();
            break;
        }

        AuthResponse response = new AuthResponse(
                "",
                username,
                role,
                info != null ? info.getFullName() : username,
                info != null ? info.getStudentId() : "",
                info != null ? info.getDepartment() : ""
        );
        response.setAvatar(info != null ? info.getAvatarUrl() : null);
        return ResponseEntity.ok(response);
    }
}
