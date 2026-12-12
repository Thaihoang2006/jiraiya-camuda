package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.ProjectEvent;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.rest.EventRest;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.EventWrapper;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller quản lý Lịch học, Lịch họp nhóm và Deadline (Calendar & Events).
 */
@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*", maxAge = 3600)
public class EventRestImpl implements EventRest {

    @Autowired
    private TeamFlowService teamFlowService;

    /**
     * Lấy danh sách sự kiện / deadline theo mã dự án (hoặc toàn bộ nếu bỏ trống projectId).
     */
    @Override
    @GetMapping
    public ResponseEntity<List<ProjectEvent>> getEvents(@RequestParam(required = false) String projectId) {
        List<ProjectEvent> events = teamFlowService.getAllEvents(projectId);
        return ResponseEntity.ok(events);
    }

    /**
     * Tạo mới một sự kiện hoặc mốc deadline cho dự án.
     */
    @Override
    @PostMapping
    public ResponseEntity<ProjectEvent> createEvent(@Valid @RequestBody EventWrapper wrapper) {
        ProjectEvent event = teamFlowService.createEvent(wrapper);
        return ResponseEntity.ok(event);
    }

    /**
     * Xóa sự kiện khỏi lịch dự án.
     */
    @Override
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteEvent(@PathVariable String id) {
        boolean deleted = teamFlowService.deleteEvent(id);
        if (!deleted) {
            throw new BusinessException("Không tìm thấy sự kiện cần xóa với mã: " + id);
        }
        return ResponseEntity.ok("Xóa sự kiện thành công!");
    }
}
