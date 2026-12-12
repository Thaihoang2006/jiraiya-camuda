package com.example.jiraiya.service;

import com.example.jiraiya.entity.TaskItem;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.wrapper.ReviewWorkflowRequest;
import com.example.jiraiya.wrapper.StartWorkflowRequest;
import com.example.jiraiya.wrapper.WorkflowTaskItemResponse;
import org.camunda.bpm.engine.HistoryService;
import org.camunda.bpm.engine.RepositoryService;
import org.camunda.bpm.engine.RuntimeService;
import org.camunda.bpm.engine.TaskService;
import org.camunda.bpm.engine.history.HistoricActivityInstance;
import org.camunda.bpm.engine.repository.ProcessDefinition;
import org.camunda.bpm.engine.runtime.ProcessInstance;
import org.camunda.bpm.engine.task.Task;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Service tích hợp trực tiếp với Camunda Process Engine.
 * Điều khiển toàn bộ vòng đời duyệt và nghiệm thu công việc:
 * Start -> Leader Review -> Exclusive Gateway -> (Approved -> Service Task -> End / Rejected -> Rework -> Review).
 */
@Service
public class WorkflowService {

    private static final Logger logger = LoggerFactory.getLogger(WorkflowService.class);
    public static final String PROCESS_KEY = "task-approval-process";

    @Autowired
    private RuntimeService runtimeService;

    @Autowired
    private TaskService taskService;

    @Autowired
    private HistoryService historyService;

    @Autowired
    private RepositoryService repositoryService;

    @Autowired
    private TeamFlowService teamFlowService;

    @Autowired(required = false)
    private NotificationService notificationService;

    /**
     * Khởi chạy quy trình nghiệm thu nhiệm vụ đồ án
     */
    public String startTaskApprovalWorkflow(StartWorkflowRequest request, String memberUsername) {
        if (request == null || request.getTaskId() == null || request.getTaskId().trim().isEmpty()) {
            throw new BusinessException("Mã nhiệm vụ (taskId) không được để trống!");
        }

        String taskId = request.getTaskId().trim();
        TaskItem task = teamFlowService.getTaskById(taskId);
        if (task == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + taskId);
        }

        String currentNorm = TeamFlowService.normalizeTaskStatus(task.getStatus());
        if (!"DOING".equals(currentNorm) && !"REWORK".equals(currentNorm)) {
            throw new BusinessException(String.format(
                    "Công việc đang ở trạng thái [%s]. Vui lòng chuyển sang [DOING] (Đang thực hiện) trước khi nộp duyệt Camunda BPMN!",
                    currentNorm));
        }

        // Cập nhật trạng thái nhiệm vụ trong TeamFlow thành IN_REVIEW (Khóa quy trình Camunda)
        teamFlowService.updateTaskStatus(taskId, "IN_REVIEW");

        Map<String, Object> variables = new HashMap<>();
        variables.put("taskId", taskId);
        variables.put("taskTitle", task.getTitle());
        variables.put("projectId", request.getProjectId() != null ? request.getProjectId() : task.getProjectId());
        variables.put("memberAssignee", memberUsername != null ? memberUsername : task.getAssignedTo());
        variables.put("submissionLink", request.getSubmissionLink() != null ? request.getSubmissionLink() : "");
        variables.put("submissionNotes", request.getSubmissionNotes() != null ? request.getSubmissionNotes() : "");

        ProcessInstance processInstance = runtimeService.startProcessInstanceByKey(PROCESS_KEY, taskId, variables);
        logger.info(">>> Đã khởi chạy thành công quy trình Camunda BPMN ID: {} cho Task: {}", processInstance.getId(), taskId);

        return processInstance.getId();
    }

    /**
     * Lấy danh sách nhiệm vụ đang chờ Nhóm trưởng Review
     */
    public List<WorkflowTaskItemResponse> getPendingLeaderTasks() {
        List<Task> tasks = taskService.createTaskQuery()
                .processDefinitionKey(PROCESS_KEY)
                .taskDefinitionKey("UserTask_LeaderReview")
                .orderByTaskCreateTime().desc()
                .list();

        return tasks.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    /**
     * Lấy danh sách nhiệm vụ đang cần Thành viên chỉnh sửa lại (sau khi bị Nhóm trưởng từ chối)
     */
    public List<WorkflowTaskItemResponse> getPendingMemberReworkTasks(String memberUsername) {
        List<Task> tasks = taskService.createTaskQuery()
                .processDefinitionKey(PROCESS_KEY)
                .taskDefinitionKey("UserTask_MemberRework")
                .orderByTaskCreateTime().desc()
                .list();

        if (memberUsername != null && !memberUsername.trim().isEmpty()) {
            tasks = tasks.stream()
                    .filter(t -> memberUsername.equalsIgnoreCase(t.getAssignee()) || memberUsername.equalsIgnoreCase((String) taskService.getVariable(t.getId(), "memberAssignee")))
                    .collect(Collectors.toList());
        }

        return tasks.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    /**
     * Nhóm trưởng đánh giá kết quả nghiệm thu (Đạt hoặc Yêu cầu sửa)
     */
    public void reviewTask(String camundaTaskId, ReviewWorkflowRequest request, String leaderUsername) {
        Task task = taskService.createTaskQuery().taskId(camundaTaskId).singleResult();
        if (task == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ Camunda với ID: " + camundaTaskId);
        }

        String taskId = (String) taskService.getVariable(camundaTaskId, "taskId");
        String taskTitle = (String) taskService.getVariable(camundaTaskId, "taskTitle");
        String memberAssignee = (String) taskService.getVariable(camundaTaskId, "memberAssignee");

        Map<String, Object> variables = new HashMap<>();
        variables.put("approved", request.getApproved());
        variables.put("leaderFeedback", request.getFeedbackComment() != null ? request.getFeedbackComment() : "");
        variables.put("leaderUser", leaderUsername);

        taskService.complete(camundaTaskId, variables);
        logger.info(">>> Nhóm trưởng '{}' đã hoàn thành bước Review trên task '{}' với kết quả approved={}",
                leaderUsername, camundaTaskId, request.getApproved());

        if (taskId != null) {
            if (Boolean.TRUE.equals(request.getApproved())) {
                teamFlowService.updateTaskStatus(taskId, "TESTING", false);
            } else {
                teamFlowService.updateTaskStatus(taskId, "REWORK", false);
            }
        }

        if (notificationService != null && memberAssignee != null && !memberAssignee.equalsIgnoreCase(leaderUsername)) {
            String label = taskTitle != null && !taskTitle.isEmpty() ? taskTitle : taskId;
            boolean approved = Boolean.TRUE.equals(request.getApproved());
            String feedback = request.getFeedbackComment() != null && !request.getFeedbackComment().trim().isEmpty()
                    ? " (" + request.getFeedbackComment().trim() + ")"
                    : "";
            notificationService.createNotification(
                    memberAssignee,
                    approved ? "Công việc đã được duyệt" : "Công việc cần chỉnh sửa lại",
                    approved ? "Task approved for QA" : "Task returned for rework",
                    approved
                            ? "\"" + label + "\" đã được duyệt và chuyển sang Kiểm thử."
                            : "\"" + label + "\" bị từ chối và yêu cầu sửa lại" + feedback + ".",
                    approved
                            ? "\"" + label + "\" was approved and moved to QA Testing."
                            : "\"" + label + "\" was returned for rework" + feedback + ".",
                    approved ? "success" : "warning",
                    taskId,
                    "TASK"
            );
        }
    }

    /**
     * Lấy danh sách nhiệm vụ đang ở bước Kiểm thử QA (sau khi Nhóm trưởng đã duyệt)
     */
    public List<WorkflowTaskItemResponse> getPendingTestingTasks() {
        List<Task> tasks = taskService.createTaskQuery()
                .processDefinitionKey(PROCESS_KEY)
                .taskDefinitionKey("UserTask_QATesting")
                .orderByTaskCreateTime().desc()
                .list();

        return tasks.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    /**
     * QA / Tester đánh giá kiểm thử (Đạt -> ServiceTask AutoComplete DONE / Lỗi -> Member Rework)
     */
    public void qaTestTask(String camundaTaskId, ReviewWorkflowRequest request, String qaUsername) {
        Task task = taskService.createTaskQuery().taskId(camundaTaskId).singleResult();
        if (task == null) {
            throw new BusinessException("Không tìm thấy tác vụ kiểm thử Camunda với ID: " + camundaTaskId);
        }

        String taskId = (String) taskService.getVariable(camundaTaskId, "taskId");
        String taskTitle = (String) taskService.getVariable(camundaTaskId, "taskTitle");
        String memberAssignee = (String) taskService.getVariable(camundaTaskId, "memberAssignee");
        boolean passed = Boolean.TRUE.equals(request.getApproved());

        Map<String, Object> variables = new HashMap<>();
        variables.put("qaPassed", passed);
        variables.put("qaFeedback", request.getFeedbackComment() != null ? request.getFeedbackComment() : "");
        variables.put("qaUser", qaUsername);

        taskService.complete(camundaTaskId, variables);
        logger.info(">>> QA '{}' đã hoàn thành bước Kiểm thử trên task '{}' với qaPassed={}",
                qaUsername, camundaTaskId, passed);

        if (!passed && taskId != null) {
            teamFlowService.updateTaskStatus(taskId, "REWORK", false);
        }

        if (notificationService != null && memberAssignee != null && !memberAssignee.equalsIgnoreCase(qaUsername)) {
            String label = taskTitle != null && !taskTitle.isEmpty() ? taskTitle : taskId;
            String feedback = request.getFeedbackComment() != null && !request.getFeedbackComment().trim().isEmpty()
                    ? " (" + request.getFeedbackComment().trim() + ")"
                    : "";
            notificationService.createNotification(
                    memberAssignee,
                    passed ? "Công việc đã hoàn thành" : "Kiểm thử phát hiện lỗi",
                    passed ? "Task passed QA" : "QA found issues",
                    passed
                            ? "\"" + label + "\" đã vượt qua kiểm thử và chuyển sang Hoàn thành."
                            : "\"" + label + "\" cần sửa lại sau kiểm thử" + feedback + ".",
                    passed
                            ? "\"" + label + "\" passed QA and is now Done."
                            : "\"" + label + "\" requires fixes after QA" + feedback + ".",
                    passed ? "success" : "warning",
                    taskId,
                    "TASK"
            );
        }
    }

    /**
     * Thành viên nộp lại bài sau khi đã chỉnh sửa theo phản hồi của Nhóm trưởng
     */
    public void resubmitReworkTask(String camundaTaskId, String updatedNotes) {
        Task task = taskService.createTaskQuery().taskId(camundaTaskId).singleResult();
        if (task == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ cần sửa với ID: " + camundaTaskId);
        }

        String taskId = (String) taskService.getVariable(camundaTaskId, "taskId");

        Map<String, Object> variables = new HashMap<>();
        if (updatedNotes != null) {
            variables.put("reworkNotes", updatedNotes);
        }

        taskService.complete(camundaTaskId, variables);
        logger.info(">>> Thành viên đã nộp lại bài cho bước '{}', quy trình quay trở lại Nhóm trưởng duyệt.", camundaTaskId);

        if (taskId != null) {
            teamFlowService.updateTaskStatus(taskId, "IN_REVIEW");
        }
    }

    /**
     * Lấy toàn bộ lịch sử các bước đã thực hiện trong quy trình Camunda (Audit History Trail)
     */
    public List<Map<String, Object>> getProcessHistory(String processInstanceId) {
        List<HistoricActivityInstance> activities = historyService.createHistoricActivityInstanceQuery()
                .processInstanceId(processInstanceId)
                .orderByHistoricActivityInstanceStartTime().asc()
                .list();

        List<Map<String, Object>> historyList = new ArrayList<>();
        for (HistoricActivityInstance act : activities) {
            Map<String, Object> item = new HashMap<>();
            item.put("activityId", act.getActivityId());
            item.put("activityName", act.getActivityName());
            item.put("activityType", act.getActivityType());
            item.put("assignee", act.getAssignee());
            item.put("startTime", act.getStartTime());
            item.put("endTime", act.getEndTime());
            item.put("durationInMillis", act.getDurationInMillis());
            historyList.add(item);
        }

        return historyList;
    }

    /**
     * Lấy danh sách định nghĩa quy trình BPMN đã triển khai trong Engine
     */
    public List<Map<String, Object>> getProcessDefinitions() {
        List<ProcessDefinition> list = repositoryService.createProcessDefinitionQuery().latestVersion().list();
        List<Map<String, Object>> result = new ArrayList<>();
        for (ProcessDefinition pd : list) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", pd.getId());
            map.put("key", pd.getKey());
            map.put("name", pd.getName());
            map.put("version", pd.getVersion());
            map.put("resourceName", pd.getResourceName());
            result.add(map);
        }
        return result;
    }

    /**
     * Chuyển một UserTask của Camunda sang DTO trả về cho giao diện hàng đợi duyệt.
     */
    private WorkflowTaskItemResponse mapToResponse(Task task) {
        Map<String, Object> vars = taskService.getVariables(task.getId());
        return new WorkflowTaskItemResponse(
                task.getId(),
                task.getName(),
                task.getProcessInstanceId(),
                (String) vars.get("taskId"),
                (String) vars.get("projectId"),
                task.getAssignee() != null ? task.getAssignee() : (String) vars.get("memberAssignee"),
                (String) vars.get("submissionLink"),
                (String) vars.get("submissionNotes"),
                task.getCreateTime()
        );
    }
}
