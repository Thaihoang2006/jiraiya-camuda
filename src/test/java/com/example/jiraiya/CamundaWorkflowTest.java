package com.example.jiraiya;

import com.example.jiraiya.rest.WorkflowRest;
import com.example.jiraiya.entity.TaskItem;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.service.WorkflowService;
import com.example.jiraiya.wrapper.ReviewWorkflowRequest;
import com.example.jiraiya.wrapper.StartWorkflowRequest;
import com.example.jiraiya.wrapper.WorkflowTaskItemResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.test.context.support.WithMockUser;

import java.util.Date;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Kiểm thử toàn diện cho module Camunda BPMN 2.0 Workflow Engine trong TeamFlow:
 * - Khởi chạy quy trình nghiệm thu đồ án
 * - Nhóm trưởng duyệt Đạt -> Tự động gọi Service Task chuyển sang DONE
 * - Nhóm trưởng yêu cầu sửa -> Chuyển về thành viên sửa bài -> Nộp lại bài
 * - Truy vết lịch sử quy trình (Camunda Audit History Trail)
 */
@SpringBootTest
public class CamundaWorkflowTest {

    @Autowired
    private WorkflowRest workflowController;

    @Autowired
    private WorkflowService workflowService;

    @Autowired
    private TeamFlowService teamFlowService;

    @BeforeEach
    void setUp() {
        teamFlowService.initSampleData();
    }

    @Test
    void testProcessDefinitionDeployment() {
        List<Map<String, Object>> defs = workflowService.getProcessDefinitions();
        assertNotNull(defs);
        assertFalse(defs.isEmpty(), "Quy trình BPMN phải được Camunda tự động nạp khi khởi động!");
        boolean foundTaskApproval = defs.stream().anyMatch(d -> WorkflowService.PROCESS_KEY.equals(d.get("key")));
        assertTrue(foundTaskApproval, "Quy trình 'task-approval-process' phải tồn tại trong Camunda Engine");
    }

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testFullWorkflow_ApprovalPath() {
        // 0. Không thể nộp duyệt trực tiếp khi task còn ở TODO
        assertThrows(BusinessException.class, () -> workflowController.submitTaskForApproval(
                new StartWorkflowRequest("TSK-105", "PRJ-01", "https://github.com/teamflow/pr/1", "Skip test")));

        // Chuyển TSK-105 từng bước: TODO -> DOING
        teamFlowService.updateTaskStatus("TSK-105", "DOING");

        // 1. Thành viên nộp bài nghiệm thu (DOING -> IN_REVIEW)
        StartWorkflowRequest startReq = new StartWorkflowRequest(
                "TSK-105", "PRJ-01", "https://github.com/teamflow/pr/1", "Hoàn thành nhiệm vụ TSK-105");
        ResponseEntity<Map<String, Object>> submitRes = workflowController.submitTaskForApproval(startReq);
        assertNotNull(submitRes.getBody());
        String procId = (String) submitRes.getBody().get("processInstanceId");
        assertNotNull(procId);

        // 2. Nhóm trưởng lấy danh sách chờ duyệt
        ResponseEntity<List<WorkflowTaskItemResponse>> pendingRes = workflowController.getPendingReviewTasks();
        assertNotNull(pendingRes.getBody());
        assertFalse(pendingRes.getBody().isEmpty());

        WorkflowTaskItemResponse currentPending = pendingRes.getBody().stream()
                .filter(t -> procId.equals(t.getProcessInstanceId()))
                .findFirst().orElse(null);
        assertNotNull(currentPending, "Nhiệm vụ vừa nộp phải xuất hiện trong hàng chờ của Nhóm trưởng");

        // 3. Nhóm trưởng duyệt ĐẠT (approved = true) -> chuyển tiếp sang Kiểm thử QA (TESTING)
        ReviewWorkflowRequest reviewReq = new ReviewWorkflowRequest(true, "Kết quả đạt chuẩn chất lượng!");
        ResponseEntity<Map<String, Object>> reviewRes = workflowController.reviewTask(currentPending.getCamundaTaskId(), reviewReq);
        assertNotNull(reviewRes.getBody());
        assertTrue((Boolean) reviewRes.getBody().get("approved"));

        TaskItem testingTask = teamFlowService.getTaskById("TSK-105");
        assertEquals("TESTING", testingTask.getStatus(), "Sau khi Nhóm trưởng duyệt, trạng thái phải chuyển sang TESTING");

        // 4. QA Tester kiểm thử & xác nhận Đạt -> Camunda Service Task tự động chuyển sang DONE
        ResponseEntity<List<WorkflowTaskItemResponse>> testingRes = workflowController.getPendingTestingTasks();
        assertNotNull(testingRes.getBody());
        WorkflowTaskItemResponse currentTesting = testingRes.getBody().stream()
                .filter(t -> procId.equals(t.getProcessInstanceId()))
                .findFirst().orElse(null);
        assertNotNull(currentTesting, "Nhiệm vụ đã duyệt phải nằm trong hàng chờ Kiểm thử QA");

        ReviewWorkflowRequest qaReq = new ReviewWorkflowRequest(true, "Kiểm thử tích hợp đạt 100%");
        workflowController.qaTestTask(currentTesting.getCamundaTaskId(), qaReq);

        TaskItem finishedTask = teamFlowService.getTaskById("TSK-105");
        assertNotNull(finishedTask);
        assertEquals("DONE", finishedTask.getStatus(), "Sau khi QA kiểm thử Đạt, Service Task phải đổi status thành DONE");

        // 5. Kiểm tra lịch sử Audit Trail trong Camunda
        ResponseEntity<List<Map<String, Object>>> historyRes = workflowController.getProcessHistory(procId);
        assertNotNull(historyRes.getBody());
        assertFalse(historyRes.getBody().isEmpty(), "Phải có vết lịch sử các hoạt động đã diễn ra trong Camunda");
    }

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testFullWorkflow_RejectionAndReworkPath() {
        TaskItem t102 = teamFlowService.getTaskById("TSK-102");
        if (t102 != null && !"DOING".equalsIgnoreCase(t102.getStatus())) {
            teamFlowService.updateTaskStatus("TSK-102", "DOING");
        }
        // 1. Khởi chạy nhiệm vụ TSK-102
        StartWorkflowRequest startReq = new StartWorkflowRequest(
                "TSK-102", "PRJ-01", "https://github.com/teamflow/pr/2", "Nộp bài TSK-102");
        ResponseEntity<Map<String, Object>> submitRes = workflowController.submitTaskForApproval(startReq);
        String procId = (String) submitRes.getBody().get("processInstanceId");

        // 2. Nhóm trưởng lấy task duyệt
        List<WorkflowTaskItemResponse> pendingList = workflowService.getPendingLeaderTasks();
        WorkflowTaskItemResponse reviewTask = pendingList.stream()
                .filter(t -> procId.equals(t.getProcessInstanceId()))
                .findFirst().orElseThrow();

        // 3. Nhóm trưởng từ chối và yêu cầu sửa lại (approved = false)
        ReviewWorkflowRequest rejectReq = new ReviewWorkflowRequest(false, "Thiếu unit test, vui lòng bổ sung");
        workflowController.reviewTask(reviewTask.getCamundaTaskId(), rejectReq);

        // 4. Kiểm tra nhiệm vụ đã chuyển sang hàng chờ Sửa lại của Thành viên
        ResponseEntity<List<WorkflowTaskItemResponse>> reworkRes = workflowController.getPendingReworkTasks("student");
        assertNotNull(reworkRes.getBody());
        WorkflowTaskItemResponse reworkTask = reworkRes.getBody().stream()
                .filter(t -> procId.equals(t.getProcessInstanceId()))
                .findFirst().orElse(null);
        assertNotNull(reworkTask, "Task bị từ chối phải chuyển về hàng chờ Rework của thành viên");

        // 5. Thành viên sửa xong và nộp lại bài
        ResponseEntity<Map<String, Object>> resubmitRes = workflowController.resubmitReworkTask(
                reworkTask.getCamundaTaskId(), "Đã bổ sung đầy đủ unit test theo yêu cầu!");
        assertNotNull(resubmitRes.getBody());

        // 6. Kiểm tra nhiệm vụ đã quay ngược lại hàng chờ Review của Nhóm trưởng
        List<WorkflowTaskItemResponse> backToReviewList = workflowService.getPendingLeaderTasks();
        boolean backInReview = backToReviewList.stream().anyMatch(t -> procId.equals(t.getProcessInstanceId()));
        assertTrue(backInReview, "Sau khi thành viên nộp lại, task phải quay lại bước Nhóm trưởng duyệt");
    }

    @Test
    void testWorkflowDefinitionsController() {
        ResponseEntity<List<Map<String, Object>>> defs = workflowController.getProcessDefinitions();
        assertNotNull(defs.getBody());
        assertFalse(defs.getBody().isEmpty());
    }

    @Test
    void testWorkflowExceptions() {
        assertThrows(BusinessException.class, () -> workflowService.startTaskApprovalWorkflow(null, "user"));
        assertThrows(BusinessException.class, () -> workflowService.startTaskApprovalWorkflow(new StartWorkflowRequest("", "P1", "link", "note"), "user"));
        assertThrows(BusinessException.class, () -> workflowService.startTaskApprovalWorkflow(new StartWorkflowRequest("NON_EXISTENT_TASK", "P1", "link", "note"), "user"));
        assertThrows(BusinessException.class, () -> workflowService.reviewTask("NON_EXISTENT_CAMUNDA_TASK", new ReviewWorkflowRequest(true, "ok"), "leader"));
        assertThrows(BusinessException.class, () -> workflowService.resubmitReworkTask("NON_EXISTENT_CAMUNDA_TASK", "notes"));
    }

    @Test
    void testPojoCoverage() {
        StartWorkflowRequest swr = new StartWorkflowRequest();
        swr.setTaskId("T1");
        swr.setProjectId("P1");
        swr.setSubmissionLink("L1");
        swr.setSubmissionNotes("N1");
        assertEquals("T1", swr.getTaskId());
        assertEquals("P1", swr.getProjectId());
        assertEquals("L1", swr.getSubmissionLink());
        assertEquals("N1", swr.getSubmissionNotes());

        ReviewWorkflowRequest rwr = new ReviewWorkflowRequest();
        rwr.setApproved(true);
        rwr.setFeedbackComment("Good");
        assertTrue(rwr.getApproved());
        assertEquals("Good", rwr.getFeedbackComment());

        Date now = new Date();
        WorkflowTaskItemResponse wtr = new WorkflowTaskItemResponse();
        wtr.setCamundaTaskId("CT1");
        wtr.setTaskName("TN");
        wtr.setProcessInstanceId("PI1");
        wtr.setTaskId("T1");
        wtr.setProjectId("P1");
        wtr.setAssignee("A1");
        wtr.setSubmissionLink("SL");
        wtr.setSubmissionNotes("SN");
        wtr.setCreateTime(now);

        assertEquals("CT1", wtr.getCamundaTaskId());
        assertEquals("TN", wtr.getTaskName());
        assertEquals("PI1", wtr.getProcessInstanceId());
        assertEquals("T1", wtr.getTaskId());
        assertEquals("P1", wtr.getProjectId());
        assertEquals("A1", wtr.getAssignee());
        assertEquals("SL", wtr.getSubmissionLink());
        assertEquals("SN", wtr.getSubmissionNotes());
        assertEquals(now, wtr.getCreateTime());
    }

    @Test
    void testWorkflowService_BranchAndEdgeCases() {
        // Validation: null request or blank taskId
        assertThrows(BusinessException.class, () ->
                workflowService.startTaskApprovalWorkflow(null, "student"));
        assertThrows(BusinessException.class, () ->
                workflowService.startTaskApprovalWorkflow(new StartWorkflowRequest("", "PRJ-01", "", ""), "student"));
        assertThrows(BusinessException.class, () ->
                workflowService.startTaskApprovalWorkflow(new StartWorkflowRequest("NON_EXISTENT", "PRJ-01", "", ""), "student"));

        // Review on non-existent Camunda task
        ReviewWorkflowRequest reviewReq = new ReviewWorkflowRequest(true, null);
        assertThrows(BusinessException.class, () ->
                workflowService.reviewTask("NON_EXISTENT_CAMUNDA_ID", reviewReq, "leader"));

        // Resubmit on non-existent Camunda task
        assertThrows(BusinessException.class, () ->
                workflowService.resubmitReworkTask("NON_EXISTENT_CAMUNDA_ID", "notes"));

        // Pending rework tasks query with null/empty filter
        List<WorkflowTaskItemResponse> allRework = workflowService.getPendingMemberReworkTasks(null);
        assertNotNull(allRework);
        List<WorkflowTaskItemResponse> emptyRework = workflowService.getPendingMemberReworkTasks("   ");
        assertNotNull(emptyRework);

        // Process history on unknown process instance
        List<Map<String, Object>> hist = workflowService.getProcessHistory("NON_EXISTENT_PROCESS_INSTANCE");
        assertNotNull(hist);
        assertTrue(hist.isEmpty());
    }
}
