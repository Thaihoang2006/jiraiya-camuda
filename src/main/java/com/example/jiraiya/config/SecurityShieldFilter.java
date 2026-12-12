package com.example.jiraiya.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Bộ lọc phòng thủ chủ động ("Giáp gai"):
 * - Phát hiện & chặn ngay các payload SQLi, XSS, Path Traversal, dò quét file nhạy cảm (.env, .git, wp-admin...).
 * - Giới hạn tần suất đăng nhập (chống brute-force) và giới hạn request API theo IP.
 * - Tự động khóa tạm thời (Auto-Ban 15 phút) các IP tấn công hoặc dò quét lặp lại.
 */
@Component
public class SecurityShieldFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(SecurityShieldFilter.class);

    // Các ngưỡng bảo vệ theo cửa sổ trượt 60 giây cho từng IP
    private static final long WINDOW_MS = 60_000L;
    private static final long BAN_DURATION_MS = 5 * 60_000L;     // Thời gian khóa tạm IP tấn công: 5 phút
    private static final long STRIKE_DECAY_MS = 10 * 60_000L;    // Sau 10 phút không vi phạm thì xóa điểm cảnh báo
    private static final int MAX_AUTH_REQ_PER_MIN = 15;          // Tối đa 15 lần thử login/register mỗi phút
    private static final int MAX_API_REQ_PER_MIN = 600;          // Tối đa 600 request API/phút (đủ cho polling 4s)
    private static final int STRIKE_BAN_THRESHOLD = 5;           // Đạt 5 điểm cảnh báo sẽ bị khóa tạm IP
    private static final int MAX_TRACKED_IPS = 10_000;           // Giới hạn bảng theo dõi để tránh tràn RAM

    // Tập mẫu Regex nhận diện nhanh SQL Injection, XSS và đường dẫn dò quét phổ biến
    private static final List<Pattern> ATTACK_PATTERNS = List.of(
            Pattern.compile("(?i)(union\\s+(all\\s+)?select|sleep\\s*\\(|benchmark\\s*\\(|waitfor\\s+delay|information_schema|pg_sleep\\s*\\(|load_file\\s*\\(|'\\s*or\\s*'1'\\s*=\\s*'1|\\bor\\s+1=1\\b|;\\s*drop\\s+table)"),
            Pattern.compile("(?i)(<\\s*script|javascript:|onerror\\s*=|onload\\s*=)"),
            Pattern.compile("(?i)(\\.\\./|\\.\\.\\\\|/\\.env|/\\.git|/wp-admin|/wp-login|/phpinfo|/etc/passwd|/actuator/env|/actuator/heapdump)")
    );

    /**
     * Bộ đếm lưu trạng thái request và điểm vi phạm (strike) của riêng từng địa chỉ IP.
     */
    private static class IpGuard {
        long windowStartMs = System.currentTimeMillis();
        int apiCount = 0;
        long authWindowStartMs = System.currentTimeMillis();
        int authCount = 0;
        long probeWindowStartMs = System.currentTimeMillis();
        int probeCount = 0;
        int strikes = 0;
        long lastStrikeMs = 0;
        long bannedUntilMs = 0;
    }

    private final Map<String, IpGuard> ipMap = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String uri = request.getRequestURI() != null ? request.getRequestURI() : "";
        String clientIp = extractClientIp(request);
        if (ipMap.size() > MAX_TRACKED_IPS) {
            ipMap.clear();
        }
        IpGuard guard = ipMap.computeIfAbsent(clientIp, k -> new IpGuard());
        long now = System.currentTimeMillis();

        synchronized (guard) {
            // Chỉ chặn API nếu IP đang trong thời gian Auto-Ban; vẫn cho tải trang tĩnh để hiển thị thông báo rõ ràng
            if (guard.bannedUntilMs > now) {
                if (uri.startsWith("/api/")) {
                    long remainSec = Math.max(1, (guard.bannedUntilMs - now) / 1000);
                    writeSecurityBlock(response, 429,
                            "HỆ THỐNG PHÒNG THỦ JIRAIYA: Phát hiện hành vi tấn công / dò quét trái phép. IP của bạn đang bị tạm khóa (" + remainSec + "s).");
                    return;
                }
            } else if (guard.bannedUntilMs > 0) {
                // Hết hạn tạm khóa -> mở lại và reset điểm cảnh báo
                guard.bannedUntilMs = 0;
                guard.strikes = 0;
            } else if (guard.strikes > 0 && now - guard.lastStrikeMs > STRIKE_DECAY_MS) {
                guard.strikes = 0;
            }
        }

        // 1. Kiểm tra payload tấn công (SQLi, XSS, Path Traversal, Scanner)
        String rawTarget = uri + (request.getQueryString() != null ? "?" + request.getQueryString() : "");
        String decodedTarget = rawTarget;
        try {
            decodedTarget = URLDecoder.decode(rawTarget, StandardCharsets.UTF_8);
        } catch (Exception ignored) {
        }

        for (Pattern p : ATTACK_PATTERNS) {
            if (p.matcher(rawTarget).find() || p.matcher(decodedTarget).find()) {
                addStrikes(guard, clientIp, 3, "Malicious payload / probe on " + uri);
                writeSecurityBlock(response, HttpServletResponse.SC_FORBIDDEN,
                        "CẢNH BÁO BẢO MẬT: Phát hiện chuỗi tấn công / dò quét trái phép. Yêu cầu bị từ chối và IP đã bị ghi nhận!");
                return;
            }
        }

        // 2. Giới hạn tần suất Brute-force đăng nhập / đăng ký (chỉ chặn tạm trong cửa sổ 60s, không ban IP cứng)
        if (uri.startsWith("/api/auth/login") || uri.startsWith("/api/auth/register")) {
            synchronized (guard) {
                if (now - guard.authWindowStartMs > WINDOW_MS) {
                    guard.authWindowStartMs = now;
                    guard.authCount = 0;
                }
                guard.authCount++;
                if (guard.authCount > MAX_AUTH_REQ_PER_MIN) {
                    long waitSec = Math.max(1, (guard.authWindowStartMs + WINDOW_MS - now) / 1000);
                    writeSecurityBlock(response, 429,
                            "Quá nhiều lần thử đăng nhập/đăng ký. Vui lòng thử lại sau " + waitSec + "s.");
                    return;
                }
            }
        } else if (uri.startsWith("/api/")) {
            // 3. Giới hạn burst scan trên /api/** (chỉ chặn tạm trong cửa sổ 60s, tương thích polling realtime 4s)
            synchronized (guard) {
                if (now - guard.windowStartMs > WINDOW_MS) {
                    guard.windowStartMs = now;
                    guard.apiCount = 0;
                }
                guard.apiCount++;
                if (guard.apiCount > MAX_API_REQ_PER_MIN) {
                    long waitSec = Math.max(1, (guard.windowStartMs + WINDOW_MS - now) / 1000);
                    writeSecurityBlock(response, 429,
                            "Tần suất gọi API vượt ngưỡng cho phép. Vui lòng thử lại sau " + waitSec + "s.");
                    return;
                }
            }
        }

        filterChain.doFilter(request, response);

        // 4. Bẫy dò quét 403 liên tục (IDOR / cố tình truy cập tài nguyên trái phép; bỏ qua 401 để tránh khóa nhầm khi JWT hết hạn)
        int status = response.getStatus();
        if (uri.startsWith("/api/") && status == 403) {
            synchronized (guard) {
                if (now - guard.probeWindowStartMs > WINDOW_MS) {
                    guard.probeWindowStartMs = now;
                    guard.probeCount = 0;
                }
                guard.probeCount++;
                if (guard.probeCount >= 20) {
                    guard.probeCount = 0;
                    addStrikes(guard, clientIp, 2, "Repeated 403 forbidden probing");
                }
            }
        }
    }

    /**
     * Cộng điểm cảnh báo (strike) cho IP vi phạm; đạt ngưỡng STRIKE_BAN_THRESHOLD sẽ khóa tạm thời.
     */
    private void addStrikes(IpGuard guard, String ip, int delta, String reason) {
        synchronized (guard) {
            guard.strikes += delta;
            guard.lastStrikeMs = System.currentTimeMillis();
            if (guard.strikes >= STRIKE_BAN_THRESHOLD) {
                guard.bannedUntilMs = System.currentTimeMillis() + BAN_DURATION_MS;
                logger.warn("[SHIELD-BAN] Auto-banned IP={} for 5m. Reason={} (strikes={})", ip, reason, guard.strikes);
            } else {
                logger.warn("[SHIELD-STRIKE] IP={} strikes={}/{} reason={}", ip, guard.strikes, STRIKE_BAN_THRESHOLD, reason);
            }
        }
    }

    /**
     * Xác định IP gốc của người dùng khi chạy phía sau Nginx reverse proxy (ưu tiên X-Forwarded-For / X-Real-IP).
     */
    private String extractClientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }

    private void writeSecurityBlock(HttpServletResponse response, int status, String message) throws IOException {
        if (response.isCommitted()) return;
        response.setStatus(status);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");
        String safeMsg = message.replace("\"", "'");
        response.getWriter().write("{\"status\":" + status + ",\"error\":\"SECURITY_SHIELD_BLOCKED\",\"message\":\"" + safeMsg + "\"}");
    }
}
