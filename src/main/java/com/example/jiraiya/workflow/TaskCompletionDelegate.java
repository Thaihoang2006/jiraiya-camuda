package com.example.jiraiya.workflow;

import com.example.jiraiya.service.TeamFlowService;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;


@Component("taskCompletionDelegate")
public class TaskCompletionDelegate implements JavaDelegate {

    private static final Logger logger = LoggerFactory.getLogger(TaskCompletionDelegate.class);

    @Autowired
    private TeamFlowService teamFlowService;

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        String taskId = (String) execution.getVariable("taskId");
        String projectId = (String) execution.getVariable("projectId");
        String leaderFeedback = (String) execution.getVariable("leaderFeedback");

        logger.info(">>> [CAMUNDA SERVICE TASK] Thực thi tự động hoàn thành Task ID: {}", taskId);
        logger.info(">>> Nhận xét của Nhóm trưởng: {}", leaderFeedback);

        if (taskId != null) {
            teamFlowService.completeTaskByWorkflow(taskId);
        }

        // Đánh dấu biến hoàn tất trong quy trình Camunda
        execution.setVariable("completedSuccessfully", true);
        execution.setVariable("completionTimestamp", System.currentTimeMillis());

        logger.info(">>> [CAMUNDA SERVICE TASK] Đã cập nhật trạng thái nhiệm vụ '{}' thành DONE thành công!", taskId);
    }
}
