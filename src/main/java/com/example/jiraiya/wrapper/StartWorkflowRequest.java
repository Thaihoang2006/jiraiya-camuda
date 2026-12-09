package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Yêu cầu nộp nhiệm vụ và khởi chạy quy trình nghiệm thu Camunda")
public class StartWorkflowRequest implements Serializable {

    @NotBlank(message = "Mã nhiệm vụ không được để trống")
    @Schema(description = "Mã nhiệm vụ trong TeamFlow (ví dụ TSK-101)", example = "TSK-101")
    private String taskId;

    @Schema(description = "Mã dự án đồ án", example = "PRJ-01")
    private String projectId;

    @Schema(description = "Đường dẫn Git commit hoặc file báo cáo nộp", example = "https://github.com/teamflow/demo/pull/12")
    private String submissionLink;

    @Schema(description = "Ghi chú kết quả thực hiện của thành viên", example = "Đã hoàn thành xong sơ đồ CSDL và script SQL, nhờ nhóm trưởng duyệt giúp!")
    private String submissionNotes;

    public StartWorkflowRequest() {}

    public StartWorkflowRequest(String taskId, String projectId, String submissionLink, String submissionNotes) {
        this.taskId = taskId;
        this.projectId = projectId;
        this.submissionLink = submissionLink;
        this.submissionNotes = submissionNotes;
    }

    public String getTaskId() { return taskId; }
    public void setTaskId(String taskId) { this.taskId = taskId; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getSubmissionLink() { return submissionLink; }
    public void setSubmissionLink(String submissionLink) { this.submissionLink = submissionLink; }

    public String getSubmissionNotes() { return submissionNotes; }
    public void setSubmissionNotes(String submissionNotes) { this.submissionNotes = submissionNotes; }
}
