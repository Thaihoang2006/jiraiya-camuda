package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import java.io.Serializable;
import java.util.Date;

@Schema(description = "Thông tin nhiệm vụ đang nằm trong quy trình xử lý của Camunda BPM")
public class WorkflowTaskItemResponse implements Serializable {

    @Schema(description = "Mã nhiệm vụ nội bộ trong Camunda Engine (dùng để hoàn thành task)", example = "9b7d8e20-7f22-11ef-93e1-0242ac120002")
    private String camundaTaskId;

    @Schema(description = "Tên bước hiện tại trong quy trình", example = "Nhóm trưởng Review kết quả")
    private String taskName;

    @Schema(description = "Mã phiên quy trình Camunda (Process Instance ID)")
    private String processInstanceId;

    @Schema(description = "Mã nhiệm vụ trong TeamFlow (Business Key)", example = "TSK-101")
    private String taskId;

    @Schema(description = "Mã dự án", example = "PRJ-01")
    private String projectId;

    @Schema(description = "Người được phân công hoặc nộp bài", example = "student")
    private String assignee;

    @Schema(description = "Link bài nộp")
    private String submissionLink;

    @Schema(description = "Ghi chú nộp bài")
    private String submissionNotes;

    @Schema(description = "Thời điểm chuyển sang bước này")
    private Date createTime;

    public WorkflowTaskItemResponse() {}

    public WorkflowTaskItemResponse(String camundaTaskId, String taskName, String processInstanceId,
                                    String taskId, String projectId, String assignee,
                                    String submissionLink, String submissionNotes, Date createTime) {
        this.camundaTaskId = camundaTaskId;
        this.taskName = taskName;
        this.processInstanceId = processInstanceId;
        this.taskId = taskId;
        this.projectId = projectId;
        this.assignee = assignee;
        this.submissionLink = submissionLink;
        this.submissionNotes = submissionNotes;
        this.createTime = createTime;
    }

    public String getCamundaTaskId() { return camundaTaskId; }
    public void setCamundaTaskId(String camundaTaskId) { this.camundaTaskId = camundaTaskId; }

    public String getTaskName() { return taskName; }
    public void setTaskName(String taskName) { this.taskName = taskName; }

    public String getProcessInstanceId() { return processInstanceId; }
    public void setProcessInstanceId(String processInstanceId) { this.processInstanceId = processInstanceId; }

    public String getTaskId() { return taskId; }
    public void setTaskId(String taskId) { this.taskId = taskId; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getAssignee() { return assignee; }
    public void setAssignee(String assignee) { this.assignee = assignee; }

    public String getSubmissionLink() { return submissionLink; }
    public void setSubmissionLink(String submissionLink) { this.submissionLink = submissionLink; }

    public String getSubmissionNotes() { return submissionNotes; }
    public void setSubmissionNotes(String submissionNotes) { this.submissionNotes = submissionNotes; }

    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }
}
