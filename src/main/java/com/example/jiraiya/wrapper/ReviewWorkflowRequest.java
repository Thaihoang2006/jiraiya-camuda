package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;

@Schema(description = "Quyết định đánh giá kết quả nghiệm thu của Nhóm trưởng")
public class ReviewWorkflowRequest implements Serializable {

    @NotNull(message = "Quyết định duyệt không được để trống")
    @Schema(description = "true: Đạt yêu cầu (Approve & Hoàn thành); false: Chưa đạt (Reject & Yêu cầu sửa lại)", example = "true")
    private Boolean approved;

    @Schema(description = "Nhận xét, đánh giá hoặc lý do yêu cầu sửa lại của Nhóm trưởng", example = "Code rất tốt, đạt chuẩn coding convention.")
    private String feedbackComment;

    public ReviewWorkflowRequest() {}

    public ReviewWorkflowRequest(Boolean approved, String feedbackComment) {
        this.approved = approved;
        this.feedbackComment = feedbackComment;
    }

    public Boolean getApproved() { return approved; }
    public void setApproved(Boolean approved) { this.approved = approved; }

    public String getFeedbackComment() { return feedbackComment; }
    public void setFeedbackComment(String feedbackComment) { this.feedbackComment = feedbackComment; }
}
