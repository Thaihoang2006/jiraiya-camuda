package com.example.jiraiya.config;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

/**
 * Tiện ích tạo, phân tích và xác thực JSON Web Token (JWT).
 * Hỗ trợ lưu trữ username, role hệ thống (ADMIN, LECTURER, STUDENT),
 * họ tên và mã số sinh viên trong Payload Claims.
 */
@Component
public class JwtTokenProvider {

    private static final Logger logger = LoggerFactory.getLogger(JwtTokenProvider.class);

    @Value("${app.jwt.secret:}")
    private String configuredSecret;

    private volatile SecretKey runtimeSigningKey;

    // Thời gian hết hạn của token: 30 ngày (tính bằng milliseconds)
    private static final long JWT_EXPIRATION_MS = 30L * 24 * 60 * 60 * 1000L;

    /**
     * Khởi tạo sẵn khóa ký HMAC-SHA256 ngay khi Spring Boot startup.
     */
    @PostConstruct
    public void initKey() {
        getSigningKey();
    }

    /**
     * Lấy SecretKey theo thứ tự ưu tiên: cấu hình app.jwt.secret -> biến môi trường JWT_SECRET -> khóa tạm sinh trong RAM.
     */
    private SecretKey getSigningKey() {
        if (runtimeSigningKey != null) {
            return runtimeSigningKey;
        }
        String envSecret = configuredSecret;
        if (envSecret == null || envSecret.isBlank()) {
            envSecret = System.getenv("JWT_SECRET");
        }
        if (envSecret != null && envSecret.trim().getBytes(StandardCharsets.UTF_8).length >= 32) {
            runtimeSigningKey = Keys.hmacShaKeyFor(envSecret.trim().getBytes(StandardCharsets.UTF_8));
        } else {
            // Sinh khóa ngẫu nhiên 256-bit theo phiên chạy để tránh lộ khóa cứng trên GitHub
            runtimeSigningKey = Jwts.SIG.HS256.key().build();
            logger.info("JwtTokenProvider initialized with ephemeral 256-bit runtime signing key.");
        }
        return runtimeSigningKey;
    }

    /**
     * Sinh JWT token cho người dùng
     */
    public String generateToken(String username, String role, String fullName, String studentId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + JWT_EXPIRATION_MS);

        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role);
        claims.put("fullName", fullName != null ? fullName : username);
        claims.put("studentId", studentId != null ? studentId : "");

        return Jwts.builder()
                .claims(claims)
                .subject(username)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey(), Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Trích xuất username (subject) từ token
     */
    public String getUsernameFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.getSubject();
    }

    /**
     * Trích xuất vai trò (role) từ token
     */
    public String getRoleFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        Object role = claims.get("role");
        return role != null ? role.toString() : "ROLE_STUDENT";
    }

    /**
     * Kiểm tra tính hợp lệ của token
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (SecurityException | MalformedJwtException e) {
            logger.error("Chữ ký JWT không hợp lệ: {}", e.getMessage());
        } catch (ExpiredJwtException e) {
            logger.error("JWT token đã hết hạn: {}", e.getMessage());
        } catch (UnsupportedJwtException e) {
            logger.error("JWT token không được hỗ trợ: {}", e.getMessage());
        } catch (IllegalArgumentException e) {
            logger.error("Chuỗi JWT rỗng hoặc không đúng định dạng: {}", e.getMessage());
        }
        return false;
    }
}
