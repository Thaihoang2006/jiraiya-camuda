package com.example.demo.service;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service quản lý người dùng và cấp phát thông tin UserDetails cho Spring Security.
 * Hỗ trợ các tài khoản mặc định và lưu trữ tài khoản người dùng đăng ký mới.
 */
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final Map<String, UserInfo> userStore = new ConcurrentHashMap<>();

    public static class UserInfo {
        private final String username;
        private final String passwordHash;
        private final String role; // Ví dụ: "ROLE_ADMIN", "ROLE_LECTURER", "ROLE_STUDENT"
        private final String fullName;
        private final String studentId;
        private final String department;

        public UserInfo(String username, String passwordHash, String role, String fullName, String studentId, String department) {
            this.username = username;
            this.passwordHash = passwordHash;
            this.role = role.startsWith("ROLE_") ? role : "ROLE_" + role;
            this.fullName = fullName;
            this.studentId = studentId;
            this.department = department;
        }

        public String getUsername() { return username; }
        public String getPasswordHash() { return passwordHash; }
        public String getRole() { return role; }
        public String getFullName() { return fullName; }
        public String getStudentId() { return studentId; }
        public String getDepartment() { return department; }
    }

    public void initDefaultUsers(PasswordEncoder passwordEncoder) {
        if (userStore.isEmpty()) {
            // 1. Quản trị viên
            registerUser("admin", passwordEncoder.encode("admin123"), "ROLE_ADMIN", "Quản trị viên Hệ thống", "ADMIN001", "Phòng Đào tạo");
            // 2. Giảng viên
            registerUser("lecturer", passwordEncoder.encode("lecturer123"), "ROLE_LECTURER", "TS. Trần Văn Hùng", "GV2026", "Khoa CNTT");
            // 3. Sinh viên
            registerUser("student", passwordEncoder.encode("student123"), "ROLE_STUDENT", "Nguyễn Minh Anh", "SV20260001", "Công nghệ phần mềm");
            // 4. Sinh viên demo đồng bộ frontend TeamFlow
            registerUser("minhanh@sv.edu.vn", passwordEncoder.encode("student123"), "ROLE_STUDENT", "Nguyễn Minh Anh", "SV20260001", "Công nghệ thông tin");
        }
    }

    public void registerUser(String username, String passwordHash, String role, String fullName, String studentId, String department) {
        UserInfo info = new UserInfo(username, passwordHash, role, fullName, studentId, department);
        userStore.put(username.toLowerCase(), info);
    }

    public UserInfo findUserInfo(String username) {
        if (username == null) return null;
        return userStore.get(username.toLowerCase());
    }

    public boolean userExists(String username) {
        if (username == null) return false;
        return userStore.containsKey(username.toLowerCase());
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        UserInfo info = findUserInfo(username);
        if (info == null) {
            throw new UsernameNotFoundException("Không tìm thấy người dùng với tài khoản: " + username);
        }

        return new User(
                info.getUsername(),
                info.getPasswordHash(),
                Collections.singletonList(new SimpleGrantedAuthority(info.getRole()))
        );
    }
}
