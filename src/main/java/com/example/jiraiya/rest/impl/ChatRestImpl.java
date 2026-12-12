package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.ChatMessageItem;
import com.example.jiraiya.rest.ChatRest;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.ChatMessageWrapper;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller trao đổi nhóm học tập (Team Chat).
 * Lưu trữ và truy xuất tin nhắn theo từng kênh đồ án.
 */
@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ChatRestImpl implements ChatRest {

    @Autowired
    private TeamFlowService teamFlowService;

    /**
     * Lấy toàn bộ lịch sử tin nhắn trong kênh chat của dự án.
     */
    @Override
    @GetMapping("/{projectId}")
    public ResponseEntity<List<ChatMessageItem>> getMessages(@PathVariable String projectId) {
        List<ChatMessageItem> messages = teamFlowService.getChatMessages(projectId);
        return ResponseEntity.ok(messages);
    }

    /**
     * Gửi tin nhắn mới; tự trích xuất tài khoản và vai trò người gửi từ JWT trong SecurityContext.
     */
    @Override
    @PostMapping("/{projectId}")
    public ResponseEntity<ChatMessageItem> sendMessage(
            @PathVariable String projectId,
            @Valid @RequestBody ChatMessageWrapper wrapper) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : "student";
        String fullName = wrapper.getSenderName() != null ? wrapper.getSenderName() : username;
        String role = "MEMBER";

        if (auth != null) {
            for (GrantedAuthority ga : auth.getAuthorities()) {
                if (ga.getAuthority().contains("LECTURER")) {
                    role = "LECTURER";
                    break;
                } else if (ga.getAuthority().contains("ADMIN")) {
                    role = "ADMIN";
                    break;
                }
            }
        }

        wrapper.setProjectId(projectId);
        ChatMessageItem sent = teamFlowService.sendChatMessage(wrapper, username, fullName, role);
        return ResponseEntity.ok(sent);
    }
}
