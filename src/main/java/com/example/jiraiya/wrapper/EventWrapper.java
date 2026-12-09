package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Dữ liệu tạo sự kiện, lịch học hoặc deadline")
public class EventWrapper implements Serializable {

    @Schema(description = "Mã sự kiện (nếu cập nhật)", example = "EVT-01")
    private String id;

    @Schema(description = "Mã dự án liên quan", example = "PRJ-01")
    private String projectId;

    @NotBlank(message = "Tiêu đề sự kiện không được để trống")
    @Schema(description = "Tiêu đề sự kiện", example = "Họp nhóm Sprint 2 - Review UI")
    private String title;

    @NotBlank(message = "Thời gian sự kiện không được để trống")
    @Schema(description = "Ngày diễn ra sự kiện (YYYY-MM-DD)", example = "2026-10-28")
    private String eventDate;

    @Schema(description = "Loại sự kiện: CLASS, DEADLINE, MEETING", example = "MEETING")
    private String eventType;

    @Schema(description = "Địa điểm hoặc link Google Meet", example = "Google Meet / Phòng 302")
    private String location;

    public EventWrapper() {}

    public EventWrapper(String projectId, String title, String eventDate, String eventType, String location) {
        this.projectId = projectId;
        this.title = title;
        this.eventDate = eventDate;
        this.eventType = eventType;
        this.location = location;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getEventDate() { return eventDate; }
    public void setEventDate(String eventDate) { this.eventDate = eventDate; }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
}
