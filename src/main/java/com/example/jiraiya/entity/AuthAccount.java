package com.example.jiraiya.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

/**
 * Tài khoản đăng nhập cục bộ / OAuth lưu bền vững trong MySQL để không bị mất khi khởi động lại container.
 */
@Entity
@Table(name = "auth_accounts")
public class AuthAccount {

    @Id
    @Column(length = 120)
    private String usernameKey;

    @Column(nullable = false, length = 120)
    private String username;

    @Column(nullable = false, length = 255)
    private String passwordHash;

    @Column(nullable = false, length = 40)
    private String role;

    @Column(nullable = false, length = 150)
    private String fullName;

    @Column(length = 50)
    private String studentId;

    @Column(length = 120)
    private String department;

    @Lob
    @Column(name = "avatar_url", columnDefinition = "LONGTEXT")
    private String avatarUrl;

    public AuthAccount() {}

    public AuthAccount(String usernameKey, String username, String passwordHash, String role, String fullName, String studentId, String department) {
        this.usernameKey = usernameKey;
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
        this.fullName = fullName;
        this.studentId = studentId;
        this.department = department;
    }

    public String getUsernameKey() { return usernameKey; }
    public void setUsernameKey(String usernameKey) { this.usernameKey = usernameKey; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
}
