package com.example.jiraiya.rest.impl;

import com.example.jiraiya.rest.WorkflowRest;
import com.example.jiraiya.service.WorkflowService;
import com.example.jiraiya.wrapper.ReviewWorkflowRequest;
import com.example.jiraiya.wrapper.StartWorkflowRequest;
import com.example.jiraiya.wrapper.WorkflowTaskItemResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller điều khiển quy trình nghiệp vụ BPMN qua Camunda Workflow Engine:
 * - Thành viên nộp bài nghiệm thu
 * - Nhóm trưởng duyệt hoặc yêu cầu chỉnh sửa lại
 * - Tự động cập nhật tiến độ đồ án và lưu lịch sử quy trình
 */
@RestController
@RequestMapping("/api/workflow")
@CrossOrigin(origins = "*", maxAge = 3600)
public class WorkflowRestImpl implements WorkflowRest {

    @Autowired
    private WorkflowService workflowService;

    /**
     * Thành viên nộp công việc từ Đang thực hiện sang Chờ duyệt và khởi tạo phiên quy trình Camunda BPMN.
     */
    @Override
    @PostMapping("/tasks/submit")
    public ResponseEntity<Map<String, Object>> submitTaskForApproval(@Valid @RequestBody StartWorkflowRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth != null ? auth.getName() : "student";

        String processInstanceId = workflowService.startTaskApprovalWorkflow(request, currentUsername);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Đã nộp nhiệm vụ và khởi chạy quy trình nghiệm thu Camunda thành công!");
        response.put("processInstanceId", processInstanceId);
        response.put("taskId", request.getTaskId());
        response.put("status", "IN_REVIEW");

        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/tasks/pending-review")
    public ResponseEntity<List<WorkflowTaskItemResponse>> getPendingReviewTasks() {
        List<WorkflowTaskItemResponse> list = workflowService.getPendingLeaderTasks();
        return ResponseEntity.ok(list);
    }

    /**
     * Chủ/Phó dự án duyệt bước Chờ duyệt (IN_REVIEW): đạt -> Kiểm thử (TESTING), từ chối -> Sửa lại (REWORK).
     */
    @Override
    @PostMapping("/tasks/{camundaTaskId}/review")
    public ResponseEntity<Map<String, Object>> reviewTask(
            @PathVariable String camundaTaskId,
            @Valid @RequestBody ReviewWorkflowRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth != null ? auth.getName() : "student";

        workflowService.reviewTask(camundaTaskId, request, currentUsername);

        Map<String, Object> response = new HashMap<>();
        response.put("camundaTaskId", camundaTaskId);
        response.put("approved", request.getApproved());
        response.put("message", request.getApproved()
                ? "Nhiệm vụ đã được duyệt Đạt! Đã chuyển tiếp sang bước Kiểm thử QA (TESTING)."
                : "Đã từ chối nhiệm vụ và yêu cầu thành viên chỉnh sửa lại theo góp ý.");

        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/tasks/pending-testing")
    public ResponseEntity<List<WorkflowTaskItemResponse>> getPendingTestingTasks() {
        List<WorkflowTaskItemResponse> list = workflowService.getPendingTestingTasks();
        return ResponseEntity.ok(list);
    }

    /**
     * Bước Kiểm thử (TESTING): đạt -> Hoàn thành (DONE), lỗi -> trả về bước Sửa lại (REWORK).
     */
    @Override
    @PostMapping("/tasks/{camundaTaskId}/qa")
    public ResponseEntity<Map<String, Object>> qaTestTask(
            @PathVariable String camundaTaskId,
            @Valid @RequestBody ReviewWorkflowRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth != null ? auth.getName() : "student";

        workflowService.qaTestTask(camundaTaskId, request, currentUsername);

        Map<String, Object> response = new HashMap<>();
        response.put("camundaTaskId", camundaTaskId);
        response.put("approved", request.getApproved());
        response.put("message", request.getApproved()
                ? "Kiểm thử QA đạt! Camunda Service Task đã tự động chuyển trạng thái DONE."
                : "Phát hiện lỗi kiểm thử — đã chuyển về bước chỉnh sửa (Rework).");

        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/tasks/pending-rework")
    public ResponseEntity<List<WorkflowTaskItemResponse>> getPendingReworkTasks(
            @RequestParam(required = false) String memberUsername) {
        List<WorkflowTaskItemResponse> list = workflowService.getPendingMemberReworkTasks(memberUsername);
        return ResponseEntity.ok(list);
    }

    @Override
    @PostMapping("/tasks/{camundaTaskId}/resubmit")
    public ResponseEntity<Map<String, Object>> resubmitReworkTask(
            @PathVariable String camundaTaskId,
            @RequestParam(required = false) String updatedNotes) {
        workflowService.resubmitReworkTask(camundaTaskId, updatedNotes);

        Map<String, Object> response = new HashMap<>();
        response.put("camundaTaskId", camundaTaskId);
        response.put("message", "Đã nộp lại bài thành công! Nhiệm vụ đã quay lại hàng chờ kiểm tra của Nhóm trưởng.");

        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/instances/{processInstanceId}/history")
    public ResponseEntity<List<Map<String, Object>>> getProcessHistory(
            @PathVariable String processInstanceId) {
        List<Map<String, Object>> history = workflowService.getProcessHistory(processInstanceId);
        return ResponseEntity.ok(history);
    }

    @Override
    @GetMapping("/definitions")
    public ResponseEntity<List<Map<String, Object>>> getProcessDefinitions() {
        List<Map<String, Object>> definitions = workflowService.getProcessDefinitions();
        return ResponseEntity.ok(definitions);
    }
}
