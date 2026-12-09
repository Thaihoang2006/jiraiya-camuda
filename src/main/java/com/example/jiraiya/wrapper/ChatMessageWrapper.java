package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Dữ liệu gửi tin nhắn trao đổi trong nhóm")
public class ChatMessageWrapper implements Serializable {

    @NotBlank(message = "Mã dự án kênh chat không được để trống")
    @Schema(description = "Mã dự án (Kênh chat)", example = "PRJ-01")
    private String projectId;

    @NotBlank(message = "Nội dung tin nhắn không được để trống")
    @Schema(description = "Nội dung tin nhắn", example = "Chào các bạn, mình đã đẩy code bản cập nhật mới lên repo nhé!")
    private String content;

    @Schema(description = "Người gửi (Tùy chọn, hệ thống tự lấy từ Token đăng nhập)")
    private String senderName;

    public ChatMessageWrapper() {}

    public ChatMessageWrapper(String projectId, String content) {
        this.projectId = projectId;
        this.content = content;
    }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }
}
