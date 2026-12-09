package com.example.jiraiya.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Thực thể thông báo nội bộ theo từng người dùng (hỗ trợ song ngữ VI/EN và lưu bền vững MySQL).
 */
@Entity
@Table(name = "app_notifications")
public class AppNotification {

    @Id
    @Column(length = 80)
    private String id;

    @Column(nullable = false, length = 150)
    private String recipientUsername;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, length = 255)
    private String titleEn;

    @Column(nullable = false, length = 1000)
    private String message;

    @Column(nullable = false, length = 1000)
    private String messageEn;

    @Column(nullable = false, length = 30)
    private String type = "info";

    @Column(length = 80)
    private String targetId;

    @Column(length = 30)
    private String targetType = "PROJECT";

    @Column(nullable = false)
    private boolean unread = true;

    @Column(nullable = false)
    private Long createdAt;

    public AppNotification() {}

    public AppNotification(
            String id,
            String recipientUsername,
            String title,
            String titleEn,
            String message,
            String messageEn,
            String type,
            String targetId,
            String targetType,
            boolean unread,
            Long createdAt) {
        this.id = id;
        this.recipientUsername = recipientUsername;
        this.title = title;
        this.titleEn = titleEn;
        this.message = message;
        this.messageEn = messageEn;
        this.type = type != null ? type : "info";
        this.targetId = targetId;
        this.targetType = targetType != null ? targetType : "TASK";
        this.unread = unread;
        this.createdAt = createdAt != null ? createdAt : System.currentTimeMillis();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getRecipientUsername() { return recipientUsername; }
    public void setRecipientUsername(String recipientUsername) { this.recipientUsername = recipientUsername; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getTitleEn() { return titleEn; }
    public void setTitleEn(String titleEn) { this.titleEn = titleEn; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getMessageEn() { return messageEn; }
    public void setMessageEn(String messageEn) { this.messageEn = messageEn; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTargetId() { return targetId; }
    public void setTargetId(String targetId) { this.targetId = targetId; }

    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }

    public boolean isUnread() { return unread; }
    public void setUnread(boolean unread) { this.unread = unread; }

    public Long getCreatedAt() { return createdAt; }
    public void setCreatedAt(Long createdAt) { this.createdAt = createdAt; }
}
