package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * Entity ChatMessageItem: Tin nhắn trao đổi trong kênh nhóm đồ án.
 */
@Entity
@Table(name = "CHAT_MESSAGES")
public class ChatMessageItem implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @Column(name = "ID", nullable = false, length = 64)
    private String id;

    @Column(name = "PROJECT_ID", nullable = false, length = 64)
    private String projectId; // Kênh chat của nhóm

    @Column(name = "SENDER_USERNAME", nullable = false, length = 100)
    private String senderUsername;

    @Column(name = "SENDER_NAME")
    private String senderName;

    @Column(name = "SENDER_ROLE", length = 30)
    private String senderRole; // "LEADER", "MEMBER", "LECTURER"

    @Column(name = "CONTENT", columnDefinition = "TEXT", nullable = false)
    private String content;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "SENT_AT")
    private Date sentAt = new Date();

    public ChatMessageItem() {}

    public ChatMessageItem(String id, String projectId, String senderUsername, String senderName, String senderRole, String content) {
        this.id = id;
        this.projectId = projectId;
        this.senderUsername = senderUsername;
        this.senderName = senderName;
        this.senderRole = senderRole;
        this.content = content;
        this.sentAt = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getSenderUsername() { return senderUsername; }
    public void setSenderUsername(String senderUsername) { this.senderUsername = senderUsername; }

    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }

    public String getSenderRole() { return senderRole; }
    public void setSenderRole(String senderRole) { this.senderRole = senderRole; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public Date getSentAt() { return sentAt; }
    public void setSentAt(Date sentAt) { this.sentAt = sentAt; }
}
