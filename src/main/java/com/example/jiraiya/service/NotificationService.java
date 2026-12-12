package com.example.jiraiya.service;

import com.example.jiraiya.entity.AppNotification;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Service quản lý thông báo cá nhân theo từng người dùng (đồng bộ MySQL và bộ nhớ đệm).
 */
@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired(required = false)
    private PlatformTransactionManager transactionManager;

    private final Map<String, CopyOnWriteArrayList<AppNotification>> notificationStore = new ConcurrentHashMap<>();

    /**
     * Tạo mới một thông báo cá nhân cho người nhận (lưu đồng thời vào bộ nhớ đệm và MySQL).
     */
    public AppNotification createNotification(
            String recipientUsername,
            String title,
            String titleEn,
            String message,
            String messageEn,
            String type,
            String targetId,
            String targetType) {
        if (recipientUsername == null || recipientUsername.trim().isEmpty()) {
            return null;
        }
        String key = recipientUsername.trim().toLowerCase();
        String id = "NTF-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6);
        AppNotification notification = new AppNotification(
                id,
                key,
                title,
                titleEn != null ? titleEn : title,
                message,
                messageEn != null ? messageEn : message,
                type != null ? type : "info",
                targetId,
                targetType != null ? targetType : "TASK",
                true,
                System.currentTimeMillis()
        );

        CopyOnWriteArrayList<AppNotification> list =
                notificationStore.computeIfAbsent(key, k -> new CopyOnWriteArrayList<>());
        list.add(0, notification);

        if (entityManager != null && transactionManager != null) {
            try {
                new TransactionTemplate(transactionManager).executeWithoutResult(status ->
                        entityManager.persist(notification)
                );
            } catch (Exception ex) {
                logger.warn("Could not persist notification '{}' to DB: {}", id, ex.getMessage());
            }
        }
        return notification;
    }

    /**
     * Tạo hoặc gộp thông báo chưa đọc cùng task (tránh spam thông báo cho chủ dự án khi 1 task đổi trạng thái nhiều lần).
     */
    public AppNotification upsertTaskNotification(
            String recipientUsername,
            String title,
            String titleEn,
            String message,
            String messageEn,
            String type,
            String targetId) {
        if (recipientUsername == null || recipientUsername.trim().isEmpty()) {
            return null;
        }
        String key = recipientUsername.trim().toLowerCase();
        if (targetId != null && !targetId.isEmpty()) {
            List<AppNotification> current = getNotificationsForUser(key);
            for (AppNotification existing : current) {
                if (existing.isUnread()
                        && "TASK".equalsIgnoreCase(existing.getTargetType())
                        && targetId.equalsIgnoreCase(existing.getTargetId())) {
                    long now = System.currentTimeMillis();
                    existing.setTitle(title);
                    existing.setTitleEn(titleEn != null ? titleEn : title);
                    existing.setMessage(message);
                    existing.setMessageEn(messageEn != null ? messageEn : message);
                    existing.setType(type != null ? type : "info");
                    existing.setCreatedAt(now);
                    if (entityManager != null && transactionManager != null) {
                        try {
                            new TransactionTemplate(transactionManager).executeWithoutResult(status ->
                                    entityManager.merge(existing)
                            );
                        } catch (Exception ex) {
                            logger.warn("Could not merge upserted notification '{}': {}", existing.getId(), ex.getMessage());
                        }
                    }
                    return existing;
                }
            }
        }
        return createNotification(key, title, titleEn, message, messageEn, type, targetId, "TASK");
    }

    /**
     * Lấy tối đa 50 thông báo mới nhất của user (ưu tiên truy vấn DB rồi đồng bộ lại cache trong RAM).
     */
    public List<AppNotification> getNotificationsForUser(String username) {
        if (username == null || username.trim().isEmpty()) {
            return Collections.emptyList();
        }
        String key = username.trim().toLowerCase();
        if (entityManager != null) {
            try {
                List<AppNotification> dbList = entityManager.createQuery(
                                "SELECT n FROM AppNotification n WHERE LOWER(n.recipientUsername) = :user ORDER BY n.createdAt DESC",
                                AppNotification.class)
                        .setParameter("user", key)
                        .setMaxResults(50)
                        .getResultList();
                notificationStore.put(key, new CopyOnWriteArrayList<>(dbList));
                return dbList;
            } catch (Exception ex) {
                logger.warn("Could not query notifications for '{}' from DB: {}", key, ex.getMessage());
            }
        }
        CopyOnWriteArrayList<AppNotification> cached = notificationStore.get(key);
        return cached != null ? new ArrayList<>(cached) : Collections.emptyList();
    }

    /**
     * Đánh dấu 1 thông báo đã đọc theo ID (kiểm tra khớp recipientUsername để tránh sửa thông báo người khác).
     */
    public void markRead(String notificationId, String username) {
        if (notificationId == null || username == null) return;
        String key = username.trim().toLowerCase();
        CopyOnWriteArrayList<AppNotification> cached = notificationStore.get(key);
        if (cached != null) {
            for (AppNotification n : cached) {
                if (notificationId.equals(n.getId())) {
                    n.setUnread(false);
                }
            }
        }
        if (entityManager != null && transactionManager != null) {
            try {
                new TransactionTemplate(transactionManager).executeWithoutResult(status ->
                        entityManager.createQuery(
                                        "UPDATE AppNotification n SET n.unread = false WHERE n.id = :id AND LOWER(n.recipientUsername) = :user")
                                .setParameter("id", notificationId)
                                .setParameter("user", key)
                                .executeUpdate()
                );
            } catch (Exception ex) {
                logger.warn("Could not mark notification '{}' read: {}", notificationId, ex.getMessage());
            }
        }
    }

    /**
     * Đánh dấu toàn bộ thông báo chưa đọc của user thành đã đọc.
     */
    public void markAllRead(String username) {
        if (username == null) return;
        String key = username.trim().toLowerCase();
        CopyOnWriteArrayList<AppNotification> cached = notificationStore.get(key);
        if (cached != null) {
            for (AppNotification n : cached) {
                n.setUnread(false);
            }
        }
        if (entityManager != null && transactionManager != null) {
            try {
                new TransactionTemplate(transactionManager).executeWithoutResult(status ->
                        entityManager.createQuery(
                                        "UPDATE AppNotification n SET n.unread = false WHERE LOWER(n.recipientUsername) = :user AND n.unread = true")
                                .setParameter("user", key)
                                .executeUpdate()
                );
            } catch (Exception ex) {
                logger.warn("Could not mark all notifications read for '{}': {}", key, ex.getMessage());
            }
        }
    }

    /**
     * Tự động đánh dấu đã đọc các thông báo gắn với một đối tượng cụ thể (VD: lời mời PROJECT khi user vừa phản hồi).
     */
    public void markTargetRead(String username, String targetType, String targetId) {
        if (username == null || targetType == null || targetId == null) return;
        String key = username.trim().toLowerCase();
        String normType = targetType.trim().toUpperCase();
        String normId = targetId.trim();
        CopyOnWriteArrayList<AppNotification> cached = notificationStore.get(key);
        if (cached != null) {
            for (AppNotification n : cached) {
                if (normType.equalsIgnoreCase(String.valueOf(n.getTargetType()))
                        && normId.equalsIgnoreCase(String.valueOf(n.getTargetId()))) {
                    n.setUnread(false);
                }
            }
        }
        if (entityManager != null && transactionManager != null) {
            try {
                new TransactionTemplate(transactionManager).executeWithoutResult(status ->
                        entityManager.createQuery(
                                        "UPDATE AppNotification n SET n.unread = false WHERE LOWER(n.recipientUsername) = :user AND UPPER(n.targetType) = :ttype AND LOWER(n.targetId) = LOWER(:tid) AND n.unread = true")
                                .setParameter("user", key)
                                .setParameter("ttype", normType)
                                .setParameter("tid", normId)
                                .executeUpdate()
                );
            } catch (Exception ex) {
                logger.warn("Could not mark target notifications read for '{}': {}", key, ex.getMessage());
            }
        }
    }
}
