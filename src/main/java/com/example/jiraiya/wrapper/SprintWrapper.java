package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Dữ liệu tạo hoặc cập nhật Sprint")
public class SprintWrapper implements Serializable {

    private String id;

    @NotBlank(message = "Mã dự án không được để trống")
    @Schema(description = "Mã dự án thuộc về", example = "PRJ-01")
    private String projectId;

    @NotBlank(message = "Tên Sprint không được để trống")
    @Schema(description = "Tên Sprint", example = "Sprint 2 – Cổng thanh toán VNPAY")
    private String name;

    @Schema(description = "Mục tiêu của Sprint (Sprint Goal)")
    private String goal;

    @Schema(description = "Ngày bắt đầu", example = "2026-10-20")
    private String startDate;

    @Schema(description = "Ngày kết thúc dự kiến", example = "2026-11-03")
    private String endDate;

    @Schema(description = "Trạng thái: FUTURE, ACTIVE, COMPLETED", example = "ACTIVE")
    private String status;

    @Schema(description = "Thứ tự sắp xếp", example = "1")
    private Integer sequence;

    public SprintWrapper() {}

    public SprintWrapper(String projectId, String name, String goal, String startDate, String endDate, String status) {
        this.projectId = projectId;
        this.name = name;
        this.goal = goal;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getGoal() { return goal; }
    public void setGoal(String goal) { this.goal = goal; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getSequence() { return sequence; }
    public void setSequence(Integer sequence) { this.sequence = sequence; }
}
