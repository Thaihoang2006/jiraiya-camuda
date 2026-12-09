package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * Entity TaskItem: Nhiệm vụ chi tiết của đồ án nhóm.
 * Trạng thái: TODO, DOING, DONE, BLOCKED, OVERDUE.
 * Mức ưu tiên: URGENT, HIGH, MEDIUM, LOW.
 */
@Entity
@Table(name = "TASK_ITEMS")
public class TaskItem implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @Column(name = "ID", nullable = false, length = 64)
    private String id;

    @Column(name = "PROJECT_ID", nullable = false, length = 64)
    private String projectId;

    @Column(name = "TITLE", nullable = false)
    private String title;

    @Column(name = "DESCRIPTION", columnDefinition = "TEXT")
    private String description;

    @Column(name = "ASSIGNED_TO")
    private String assignedTo; // Tên hoặc email sinh viên phụ trách

    @Column(name = "ASSIGNED_BY")
    private String assignedBy; // Nhóm trưởng hoặc người giao

    @Column(name = "DUE_DATE", length = 30)
    private String dueDate;

    @Column(name = "PRIORITY", length = 30)
    private String priority = "MEDIUM"; // URGENT, HIGH, MEDIUM, LOW

    @Column(name = "STATUS", length = 30)
    private String status = "TODO"; // TODO, DOING, DONE, BLOCKED, OVERDUE

    @Column(name = "CHECKLIST_JSON", columnDefinition = "TEXT")
    private String checklistJson; // Lưu checklist việc nhỏ

    @Column(name = "COMMENTS_COUNT")
    private Integer commentsCount = 0;

    @Column(name = "COMMENTS_JSON", columnDefinition = "TEXT")
    private String commentsJson;

    @Column(name = "ISSUE_KEY", length = 30)
    private String issueKey; // TF-101

    @Column(name = "ISSUE_TYPE", length = 30)
    private String issueType = "STORY"; // EPIC, STORY, TASK, BUG, SUBTASK

    @Column(name = "EPIC_KEY", length = 30)
    private String epicKey; // TF-100 (Parent Epic)

    @Column(name = "PARENT_ID", length = 64)
    private String parentId; // For Sub-tasks

    @Column(name = "STORY_POINTS")
    private Integer storyPoints = 3;

    @Column(name = "ORIGINAL_ESTIMATE", length = 30)
    private String originalEstimate; // e.g. "2d 4h"

    @Column(name = "REMAINING_ESTIMATE", length = 30)
    private String remainingEstimate; // e.g. "1d 2h"

    @Column(name = "SPRINT_ID", length = 64)
    private String sprintId;

    @Column(name = "LABELS", length = 255)
    private String labels;

    @Column(name = "COMPONENTS", length = 255)
    private String components;

    @Column(name = "FIX_VERSION", length = 50)
    private String fixVersion;

    @Column(name = "REPORTER", length = 100)
    private String reporter;

    @Column(name = "RESOLUTION", length = 30)
    private String resolution = "UNRESOLVED";

    @Column(name = "LINKS_JSON", columnDefinition = "TEXT")
    private String linksJson; // [{"type":"blocks","targetKey":"TF-102"}]

    @Column(name = "REPO_ID", length = 64)
    private String repoId;

    @Column(name = "BRANCH_NAME", length = 255)
    private String branchName;

    @Column(name = "PR_URL", length = 500)
    private String prUrl;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "CREATED_AT")
    private Date createdAt = new Date();

    public TaskItem() {}

    public TaskItem(String id, String projectId, String title, String description,
                    String assignedTo, String assignedBy, String dueDate, String priority, String status) {
        this.id = id;
        this.projectId = projectId;
        this.title = title;
        this.description = description;
        this.assignedTo = assignedTo;
        this.assignedBy = assignedBy;
        this.dueDate = dueDate;
        this.priority = priority != null ? priority : "MEDIUM";
        this.status = status != null ? status : "TODO";
        this.commentsCount = 0;
        this.createdAt = new Date();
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

    public Integer getCommentsCount() { return commentsCount; }
    public void setCommentsCount(Integer commentsCount) { this.commentsCount = commentsCount; }

    public String getCommentsJson() { return commentsJson; }
    public void setCommentsJson(String commentsJson) { this.commentsJson = commentsJson; }

    public String getIssueKey() { return issueKey != null ? issueKey : id; }
    public void setIssueKey(String issueKey) { this.issueKey = issueKey; }

    public String getIssueType() { return issueType != null ? issueType : "TASK"; }
    public void setIssueType(String issueType) { this.issueType = issueType; }

    public String getEpicKey() { return epicKey; }
    public void setEpicKey(String epicKey) { this.epicKey = epicKey; }

    public String getParentId() { return parentId; }
    public void setParentId(String parentId) { this.parentId = parentId; }

    public Integer getStoryPoints() { return storyPoints != null ? storyPoints : 0; }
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

    public String getResolution() { return resolution != null ? resolution : "UNRESOLVED"; }
    public void setResolution(String resolution) { this.resolution = resolution; }

    public String getLinksJson() { return linksJson; }
    public void setLinksJson(String linksJson) { this.linksJson = linksJson; }

    public String getRepoId() { return repoId; }
    public void setRepoId(String repoId) { this.repoId = repoId; }

    public String getBranchName() { return branchName; }
    public void setBranchName(String branchName) { this.branchName = branchName; }

    public String getPrUrl() { return prUrl; }
    public void setPrUrl(String prUrl) { this.prUrl = prUrl; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
