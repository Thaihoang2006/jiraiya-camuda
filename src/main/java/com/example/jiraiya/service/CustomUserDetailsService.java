package com.example.jiraiya.service;

import com.example.jiraiya.entity.AuthAccount;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service quản lý người dùng và cấp phát thông tin UserDetails cho Spring Security.
 * Hỗ trợ các tài khoản mặc định và lưu trữ tài khoản người dùng đăng ký mới (có đồng bộ MySQL nếu khả dụng).
 */
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private static final Logger logger = LoggerFactory.getLogger(CustomUserDetailsService.class);
    public static final String GOOGLE_OAUTH2_PASSWORD_HASH = "GOOGLE_OAUTH2_NO_PWD";
    private final Map<String, UserInfo> userStore = new ConcurrentHashMap<>();

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired(required = false)
    private PlatformTransactionManager transactionManager;

    public static class UserInfo {
        private final String username;
        private final String passwordHash;
        private final String role; // Ví dụ: "ROLE_ADMIN", "ROLE_LECTURER", "ROLE_STUDENT"
        private final String fullName;
        private final String studentId;
        private final String department;
        private volatile String avatarUrl;

        public UserInfo(String username, String passwordHash, String role, String fullName, String studentId, String department) {
            this(username, passwordHash, role, fullName, studentId, department, null);
        }

        public UserInfo(String username, String passwordHash, String role, String fullName, String studentId, String department, String avatarUrl) {
            this.username = username;
            this.passwordHash = passwordHash;
            this.role = role.startsWith("ROLE_") ? role : "ROLE_" + role;
            this.fullName = fullName;
            this.studentId = studentId;
            this.department = department;
            this.avatarUrl = avatarUrl;
        }

        public String getUsername() { return username; }
        public String getPasswordHash() { return passwordHash; }
        public String getRole() { return role; }
        public String getFullName() { return fullName; }
        public String getStudentId() { return studentId; }
        public String getDepartment() { return department; }
        public String getAvatarUrl() { return avatarUrl; }
        public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    }

    /**
     * Khởi tạo bộ tài khoản mẫu ban đầu và nạp thêm tài khoản đã đăng ký từ bảng AUTH_ACCOUNTS.
     */
    public void initDefaultUsers(PasswordEncoder passwordEncoder) {
        loadFromDatabase();
        ensureDefaultUser("admin", passwordEncoder.encode("admin123"), "ROLE_ADMIN", "Quản trị viên Hệ thống", "ADMIN001", "Phòng Đào tạo");
        ensureDefaultUser("lecturer", passwordEncoder.encode("lecturer123"), "ROLE_LECTURER", "TS. Trần Văn Hùng", "GV2026", "Khoa CNTT");
        ensureDefaultUser("student", passwordEncoder.encode("student123"), "ROLE_STUDENT", "Nguyễn Minh Anh", "SV20260001", "Công nghệ phần mềm");
        ensureDefaultUser("minhanh@sv.edu.vn", passwordEncoder.encode("student123"), "ROLE_STUDENT", "Nguyễn Minh Anh", "SV20260001", "Công nghệ thông tin");
    }

    private void ensureDefaultUser(String username, String passwordHash, String role, String fullName, String studentId, String department) {
        if (!userStore.containsKey(username.toLowerCase())) {
            registerUser(username, passwordHash, role, fullName, studentId, department);
        }
    }

    /**
     * Đọc lại danh sách tài khoản đã lưu trong MySQL để giữ đăng nhập sau khi khởi động lại server.
     */
    private void loadFromDatabase() {
        if (entityManager == null) return;
        try {
            List<AuthAccount> accounts = entityManager
                    .createQuery("SELECT a FROM AuthAccount a", AuthAccount.class)
                    .getResultList();
            for (AuthAccount a : accounts) {
                UserInfo info = new UserInfo(
                        a.getUsername(),
                        a.getPasswordHash(),
                        a.getRole(),
                        a.getFullName(),
                        a.getStudentId(),
                        a.getDepartment(),
                        a.getAvatarUrl()
                );
                userStore.put(a.getUsernameKey(), info);
            }
        } catch (Exception ex) {
            logger.warn("Could not load auth accounts from DB: {}", ex.getMessage());
        }
    }

    public void registerUser(String username, String passwordHash, String role, String fullName, String studentId, String department) {
        UserInfo info = new UserInfo(username, passwordHash, role, fullName, studentId, department);
        String key = username.toLowerCase();
        userStore.put(key, info);
        persistAccount(key, info);
    }

    private void persistAccount(String key, UserInfo info) {
        if (entityManager == null || transactionManager == null) return;
        try {
            new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
                AuthAccount entity = new AuthAccount(
                        key,
                        info.getUsername(),
                        info.getPasswordHash(),
                        info.getRole(),
                        info.getFullName() != null ? info.getFullName() : info.getUsername(),
                        info.getStudentId(),
                        info.getDepartment()
                );
                entity.setAvatarUrl(info.getAvatarUrl());
                entityManager.merge(entity);
            });
        } catch (Exception ex) {
            logger.warn("Could not persist auth account '{}' to DB: {}", info.getUsername(), ex.getMessage());
        }
    }

    public UserInfo findUserInfo(String username) {
        if (username == null) return null;
        return userStore.get(username.toLowerCase());
    }

    /**
     * Cập nhật ảnh đại diện người dùng và lưu bền vững vào bảng auth_accounts để không bị mất sau khi đăng xuất.
     */
    public UserInfo updateUserAvatar(String username, String avatarUrl) {
        if (username == null || username.trim().isEmpty()) {
            return null;
        }
        String cleanUsername = username.trim();
        String key = cleanUsername.toLowerCase();
        String normalizedAvatar = (avatarUrl == null || avatarUrl.trim().isEmpty()) ? null : avatarUrl.trim();
        UserInfo info = userStore.get(key);
        if (info == null) {
            info = new UserInfo(
                    cleanUsername,
                    GOOGLE_OAUTH2_PASSWORD_HASH,
                    "ROLE_STUDENT",
                    cleanUsername,
                    "",
                    "",
                    normalizedAvatar
            );
            userStore.put(key, info);
        } else {
            info.setAvatarUrl(normalizedAvatar);
        }
        persistAccount(key, info);
        return info;
    }

    /**
     * Quy đổi họ tên hoặc username về đúng username/email chuẩn (dùng khi gửi thông báo theo assignee).
     */
    public String resolveUsername(String usernameOrFullName) {
        if (usernameOrFullName == null || usernameOrFullName.trim().isEmpty()) {
            return null;
        }
        String trimmed = usernameOrFullName.trim();
        UserInfo byUsername = userStore.get(trimmed.toLowerCase());
        if (byUsername != null) {
            return byUsername.getUsername();
        }
        for (UserInfo info : userStore.values()) {
            if (info.getFullName() != null && info.getFullName().trim().equalsIgnoreCase(trimmed)) {
                return info.getUsername();
            }
        }
        return trimmed;
    }

    public boolean userExists(String username) {
        if (username == null) return false;
        return userStore.containsKey(username.toLowerCase());
    }

    /**
     * Xác định tài khoản có đăng nhập qua Google OAuth2 hay không.
     * Kiểm tra cả userStore in-memory lẫn bảng auth_accounts trong MySQL để dùng được trong mọi thứ tự khởi tạo bean.
     */
    public boolean isGoogleAccount(String username) {
        if (username == null || username.trim().isEmpty()) {
            return false;
        }
        String key = username.trim().toLowerCase();
        UserInfo cached = userStore.get(key);
        if (cached != null) {
            return GOOGLE_OAUTH2_PASSWORD_HASH.equals(cached.getPasswordHash())
                    || "Google User".equalsIgnoreCase(cached.getDepartment());
        }
        if (entityManager != null) {
            try {
                AuthAccount account = entityManager.find(AuthAccount.class, key);
                if (account != null) {
                    return GOOGLE_OAUTH2_PASSWORD_HASH.equals(account.getPasswordHash())
                            || "Google User".equalsIgnoreCase(account.getDepartment());
                }
            } catch (Exception ex) {
                logger.warn("Could not inspect auth account '{}' in DB: {}", username, ex.getMessage());
            }
        }
        return false;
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
