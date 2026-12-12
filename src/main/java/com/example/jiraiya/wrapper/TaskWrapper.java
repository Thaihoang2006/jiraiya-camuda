package com.example.jiraiya.wrapper;

import com.fasterxml.jackson.annotation.JsonAlias;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Dữ liệu tạo hoặc cập nhật Nhiệm vụ (Task)")
public class TaskWrapper implements Serializable {

    @Schema(description = "Mã nhiệm vụ (nếu cập nhật)", example = "TSK-101")
    private String id;

    @NotBlank(message = "Mã dự án không được để trống")
    @Schema(description = "Mã dự án thuộc về", example = "PRJ-01")
    private String projectId;

    @NotBlank(message = "Tiêu đề nhiệm vụ không được để trống")
    @Schema(description = "Tiêu đề nhiệm vụ", example = "Thiết kế CSDL quan hệ cho module Đơn hàng")
    private String title;

    @Schema(description = "Mô tả chi tiết và tiêu chí hoàn thành")
    private String description;

    @Schema(description = "Người phụ trách", example = "Nguyễn Minh Anh")
    @JsonAlias("assignee")
    private String assignedTo;

    @Schema(description = "Người giao việc (Nhóm trưởng)", example = "Trần Văn Hùng")
    private String assignedBy;

    @Schema(description = "Hạn hoàn thành", example = "2026-10-30")
    private String dueDate;

    @Schema(description = "Mức độ ưu tiên: URGENT, HIGH, MEDIUM, LOW", example = "HIGH")
    private String priority;

    @Schema(description = "Trạng thái: TODO, DOING, DONE, BLOCKED, OVERDUE", example = "TODO")
    private String status;

    @Schema(description = "Chuỗi JSON danh sách checklist việc nhỏ")
    private String checklistJson;

    @Schema(description = "Chuỗi JSON danh sách bình luận trao đổi")
    private String commentsJson;

    @Schema(description = "Số lượng bình luận")
    private Integer commentsCount;

    @Schema(description = "Mã định danh Issue theo chuẩn Jira", example = "TF-101")
    private String issueKey;

    @Schema(description = "Loại Issue: EPIC, STORY, TASK, BUG, SUBTASK", example = "STORY")
    @JsonAlias("type")
    private String issueType;

    @Schema(description = "Mã Epic cha (nếu thuộc Epic)", example = "TF-100")
    @JsonAlias("epicId")
    private String epicKey;

    @Schema(description = "Mã Task/Story cha (nếu là Sub-task)", example = "TSK-101")
    private String parentId;

    @Schema(description = "Điểm ước lượng Story Points (Agile)", example = "5")
    private Integer storyPoints;

    @Schema(description = "Ước lượng thời gian ban đầu", example = "2d 4h")
    private String originalEstimate;

    @Schema(description = "Thời gian ước lượng còn lại", example = "1d 2h")
    private String remainingEstimate;

    @Schema(description = "Mã Sprint tham gia", example = "SPR-02")
    private String sprintId;

    @Schema(description = "Nhãn phân loại (phân cách bằng dấu phẩy)", example = "frontend,ui,auth")
    private String labels;

    @Schema(description = "Thành phần hệ thống", example = "PaymentModule")
    private String components;

    @Schema(description = "Phiên bản phát hành", example = "v1.0.0")
    private String fixVersion;

    @Schema(description = "Người báo cáo / tạo issue", example = "Nguyễn Minh Anh")
    private String reporter;

    @Schema(description = "Trạng thái giải quyết", example = "UNRESOLVED")
    private String resolution;

    @Schema(description = "Chuỗi JSON liên kết Issue khác (blocks, relates to, duplicates)")
    private String linksJson;

    @Schema(description = "ID kho mã nguồn liên kết")
    private String repoId;

    @Schema(description = "Tên nhánh Git")
    private String branchName;

    @Schema(description = "URL Pull Request")
    private String prUrl;

    public TaskWrapper() {}

    public TaskWrapper(String projectId, String title, String assignedTo, String dueDate, String priority) {
        this.projectId = projectId;
        this.title = title;
        this.assignedTo = assignedTo;
        this.dueDate = dueDate;
        this.priority = priority;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }

    public String getAssignedBy() { return assignedBy; }
    public void setAssignedBy(String assignedBy) { this.assignedBy = assignedBy; }

    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getChecklistJson() { return checklistJson; }
    public void setChecklistJson(String checklistJson) { this.checklistJson = checklistJson; }

    public String getCommentsJson() { return commentsJson; }
    public void setCommentsJson(String commentsJson) { this.commentsJson = commentsJson; }

    public Integer getCommentsCount() { return commentsCount; }
    public void setCommentsCount(Integer commentsCount) { this.commentsCount = commentsCount; }

    public String getIssueKey() { return issueKey; }
    public void setIssueKey(String issueKey) { this.issueKey = issueKey; }

    public String getIssueType() { return issueType; }
    public void setIssueType(String issueType) { this.issueType = issueType; }

    public String getEpicKey() { return epicKey; }
    public void setEpicKey(String epicKey) { this.epicKey = epicKey; }

    public String getParentId() { return parentId; }
    public void setParentId(String parentId) { this.parentId = parentId; }

    public Integer getStoryPoints() { return storyPoints; }
    public void setStoryPoints(Integer storyPoints) { this.storyPoints = storyPoints; }

    public String getOriginalEstimate() { return originalEstimate; }
    public void setOriginalEstimate(String originalEstimate) { this.originalEstimate = originalEstimate; }

    public String getRemainingEstimate() { return remainingEstimate; }
    public void setRemainingEstimate(String remainingEstimate) { this.remainingEstimate = remainingEstimate; }

    public String getSprintId() { return sprintId; }
    public void setSprintId(String sprintId) { this.sprintId = sprintId; }

    public String getLabels() { return labels; }
    public void setLabels(String labels) { this.labels = labels; }

    public String getComponents() { return components; }
    public void setComponents(String components) { this.components = components; }

    public String getFixVersion() { return fixVersion; }
    public void setFixVersion(String fixVersion) { this.fixVersion = fixVersion; }

    public String getReporter() { return reporter; }
    public void setReporter(String reporter) { this.reporter = reporter; }

    public String getResolution() { return resolution; }
    public void setResolution(String resolution) { this.resolution = resolution; }

    public String getLinksJson() { return linksJson; }
    public void setLinksJson(String linksJson) { this.linksJson = linksJson; }

    public String getRepoId() { return repoId; }
    public void setRepoId(String repoId) { this.repoId = repoId; }

    public String getBranchName() { return branchName; }
    public void setBranchName(String branchName) { this.branchName = branchName; }

    public String getPrUrl() { return prUrl; }
    public void setPrUrl(String prUrl) { this.prUrl = prUrl; }
}
