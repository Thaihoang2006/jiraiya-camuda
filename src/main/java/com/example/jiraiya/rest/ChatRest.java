package com.example.jiraiya.rest;

import com.example.jiraiya.entity.ChatMessageItem;
import com.example.jiraiya.wrapper.ChatMessageWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

/**
 * Hợp đồng REST API kênh Trao đổi nhóm (/api/chat):
 * Chỉ thành viên đã tham gia dự án hoặc Admin mới được đọc và gửi tin nhắn vào kênh nhóm.
 */
@Tag(name = "5. Team Chat (Trao đổi Nhóm)", description = "REST APIs gửi và nhận tin nhắn theo từng kênh nhóm đồ án")
@SecurityRequirement(name = "bearerAuth")
public interface ChatRest {

    @GetMapping("/{projectId}")
    @Operation(summary = "Lấy lịch sử tin nhắn trao đổi trong kênh nhóm đồ án")
    @PreAuthorize("@projectSecurity.isMember(#projectId, authentication) or hasRole('ADMIN')")
    ResponseEntity<List<ChatMessageItem>> getMessages(@PathVariable String projectId);

    @PostMapping("/{projectId}")
    @Operation(summary = "Gửi tin nhắn mới vào kênh nhóm đồ án",
               description = "Hệ thống tự động nhận diện người gửi qua JWT Token hoặc thông tin gửi kèm.")
    @PreAuthorize("@projectSecurity.isMember(#projectId, authentication) or hasRole('ADMIN')")
    ResponseEntity<ChatMessageItem> sendMessage(
            @PathVariable String projectId,
            @Valid @RequestBody ChatMessageWrapper wrapper);
}
