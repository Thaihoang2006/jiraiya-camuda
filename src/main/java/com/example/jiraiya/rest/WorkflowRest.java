package com.example.jiraiya.rest;

import com.example.jiraiya.wrapper.ReviewWorkflowRequest;
import com.example.jiraiya.wrapper.StartWorkflowRequest;
import com.example.jiraiya.wrapper.WorkflowTaskItemResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Hợp đồng REST API tích hợp Camunda BPMN 2.0 (/api/workflow):
 * Phục vụ quy trình nộp duyệt -> Leader Review -> QA Testing -> Hoàn thành (DONE) / Rework.
 */
@Tag(name = "6. Camunda Workflow (Quy trình Nghiệm thu Đồ án)", description = "APIs điều khiển luồng công việc tự động bằng Camunda BPMN 2.0 Engine")
@SecurityRequirement(name = "bearerAuth")
public interface WorkflowRest {

    @PostMapping("/tasks/submit")
    @Operation(summary = "1. Thành viên nộp bài / khởi chạy quy trình nghiệm thu Camunda",
               description = "Khởi chạy quy trình task-approval-process và chuyển giao công việc vào hàng chờ của Nhóm trưởng.")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<Map<String, Object>> submitTaskForApproval(@Valid @RequestBody StartWorkflowRequest request);

    @GetMapping("/tasks/pending-review")
    @Operation(summary = "2. Lấy danh sách nhiệm vụ đang chờ Nhóm trưởng Review & Duyệt")
    @PreAuthorize("hasRole('STUDENT') or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<List<WorkflowTaskItemResponse>> getPendingReviewTasks();

    @PostMapping("/tasks/{camundaTaskId}/review")
    @Operation(summary = "3. Nhóm trưởng Đánh giá nghiệm thu (Đạt hoặc Yêu cầu sửa lại)",
               description = "Nếu approved=true: Camunda chuyển tiếp sang bước Kiểm thử QA (TESTING). Nếu approved=false: Chuyển sang bước Sửa lại cho thành viên.")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<Map<String, Object>> reviewTask(
            @Parameter(description = "Mã nhiệm vụ nội bộ Camunda (lấy từ API pending-review)") @PathVariable String camundaTaskId,
            @Valid @RequestBody ReviewWorkflowRequest request);

    @GetMapping("/tasks/pending-testing")
    @Operation(summary = "3b. Lấy danh sách nhiệm vụ đang ở bước Kiểm thử QA (TESTING)")
    @PreAuthorize("hasRole('STUDENT') or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<List<WorkflowTaskItemResponse>> getPendingTestingTasks();

    @PostMapping("/tasks/{camundaTaskId}/qa")
    @Operation(summary = "3c. QA / Tester xác nhận kết quả Kiểm thử (Đạt -> Service Task DONE / Lỗi -> Rework)")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<Map<String, Object>> qaTestTask(
            @PathVariable String camundaTaskId,
            @Valid @RequestBody ReviewWorkflowRequest request);

    @GetMapping("/tasks/pending-rework")
    @Operation(summary = "4. Lấy danh sách nhiệm vụ cần Thành viên chỉnh sửa lại")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<List<WorkflowTaskItemResponse>> getPendingReworkTasks(
            @Parameter(description = "Lọc theo tài khoản thành viên (để trống nếu lấy tất cả)") @RequestParam(required = false) String memberUsername);

    @PostMapping("/tasks/{camundaTaskId}/resubmit")
    @Operation(summary = "5. Thành viên nộp lại bài sau khi đã chỉnh sửa xong",
               description = "Quy trình Camunda sẽ tự động chuyển ngược lại bước Nhóm trưởng Review.")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    ResponseEntity<Map<String, Object>> resubmitReworkTask(
            @PathVariable String camundaTaskId,
            @RequestParam(required = false) String updatedNotes);

    @GetMapping("/instances/{processInstanceId}/history")
    @Operation(summary = "6. Xem lịch sử chi tiết các bước trong quy trình (Camunda Audit Trail)",
               description = "Hiển thị từng bước ai làm, bắt đầu khi nào, kết thúc khi nào và mất bao nhiêu thời gian.")
    ResponseEntity<List<Map<String, Object>>> getProcessHistory(
            @Parameter(description = "Mã phiên quy trình Camunda Process Instance ID") @PathVariable String processInstanceId);

    @GetMapping("/definitions")
    @Operation(summary = "7. Danh sách quy trình BPMN 2.0 đã nạp trong Camunda Engine")
    ResponseEntity<List<Map<String, Object>>> getProcessDefinitions();
}
