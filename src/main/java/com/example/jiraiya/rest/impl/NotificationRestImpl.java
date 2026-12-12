package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.AppNotification;
import com.example.jiraiya.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * REST API lấy và cập nhật trạng thái thông báo cho người dùng hiện tại.
 */
@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*", maxAge = 3600)
public class NotificationRestImpl {

    @Autowired
    private NotificationService notificationService;

    /**
     * Trả về tối đa 50 thông báo mới nhất của tài khoản đang đăng nhập.
     */
    @GetMapping
    public ResponseEntity<List<AppNotification>> getMyNotifications() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.ok(Collections.emptyList());
        }
        return ResponseEntity.ok(notificationService.getNotificationsForUser(auth.getName()));
    }

    /**
     * Đánh dấu một thông báo cụ thể là đã đọc (chỉ áp dụng nếu đúng chủ sở hữu thông báo).
     */
    @PatchMapping("/{id}/read")
    public ResponseEntity<Map<String, Object>> markRead(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            notificationService.markRead(id, auth.getName());
        }
        return ResponseEntity.ok(Map.of("ok", true));
    }

    /**
     * Đánh dấu toàn bộ thông báo chưa đọc của người dùng hiện tại thành đã đọc.
     */
    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllRead() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            notificationService.markAllRead(auth.getName());
        }
        return ResponseEntity.ok(Map.of("ok", true));
    }
}
