package com.example.jiraiya;

import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.DocumentService;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.service.WorkflowService;
import com.example.jiraiya.workflow.TaskCompletionDelegate;
import com.example.jiraiya.wrapper.ReviewWorkflowRequest;
import com.example.jiraiya.wrapper.StartWorkflowRequest;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
public class BranchCoverageOptimizationTest {

    @Autowired
    private DocumentService documentService;

    @Autowired
    private WorkflowService workflowService;

    @Autowired
    private TeamFlowService teamFlowService;

    @BeforeEach
    void setUp() {
        teamFlowService.initSampleData();
    }

    // ==========================================
    // 1. DOCUMENT SERVICE BRANCH COVERAGE
    // ==========================================

    @Test
    @DisplayName("DocumentService: test blank and null parameters across all methods")
    void testDocumentService_NullAndBlankBranches() {
        // getDocumentsByAppId null & blank
        assertThrows(ValidationException.class, () -> documentService.getDocumentsByAppId(null));
        assertThrows(ValidationException.class, () -> documentService.getDocumentsByAppId("   "));

        // getDocumentsByOwner null & blank
        assertThrows(ValidationException.class, () -> documentService.getDocumentsByOwner(null));
        assertThrows(ValidationException.class, () -> documentService.getDocumentsByOwner("   "));

        // softDeleteByAppId null & blank
        assertThrows(ValidationException.class, () -> documentService.softDeleteByAppId(null));
        assertThrows(ValidationException.class, () -> documentService.softDeleteByAppId("   "));

        // getHistoryVersions null & blank combinations
        assertThrows(ValidationException.class, () -> documentService.getHistoryVersions(null, "APP01"));
        assertThrows(ValidationException.class, () -> documentService.getHistoryVersions("   ", "APP01"));
        assertThrows(ValidationException.class, () -> documentService.getHistoryVersions("file.pdf", null));
        assertThrows(ValidationException.class, () -> documentService.getHistoryVersions("file.pdf", "   "));

        // getLatestDocument null & blank combinations
        assertThrows(ValidationException.class, () -> documentService.getLatestDocument(null, "APP01"));
        assertThrows(ValidationException.class, () -> documentService.getLatestDocument("   ", "APP01"));
        assertThrows(ValidationException.class, () -> documentService.getLatestDocument("file.pdf", null));
        assertThrows(ValidationException.class, () -> documentService.getLatestDocument("file.pdf", "   "));

        // download null & blank
        assertThrows(ValidationException.class, () -> documentService.download("   "));

        // downloadById null & blank
        assertThrows(ValidationException.class, () -> documentService.downloadById("   "));

        // getDoc null & blank appId
        assertThrows(ValidationException.class, () -> documentService.getDoc("", 0, 10, "creationTime", "desc", null));
        assertThrows(ValidationException.class, () -> documentService.getDoc("", 0, 10, "creationTime", "desc", "   "));

        // getDocCount null & blank appId
        assertThrows(ValidationException.class, () -> documentService.getDocCount("", null));
        assertThrows(ValidationException.class, () -> documentService.getDocCount("", "   "));
    }

    // ==========================================
    // 2. WORKFLOW SERVICE BRANCH COVERAGE
    // ==========================================

    @Test
    @DisplayName("WorkflowService: test all variable branches in start, review and resubmit")
    void testWorkflowService_VariableBranches() {
        // Move TSK-105 & TSK-106 to DOING first (sequential workflow TODO -> DOING -> IN_REVIEW)
        teamFlowService.updateTaskStatus("TSK-105", "DOING");
        teamFlowService.updateTaskStatus("TSK-106", "DOING");

        // Start workflow with explicit non-null projectId, assignee, submissionLink, submissionNotes
        StartWorkflowRequest fullReq = new StartWorkflowRequest(
                "TSK-105", "PRJ-01", "https://github.com/teamflow/pr/1", "Submission notes provided");
        String pid1 = workflowService.startTaskApprovalWorkflow(fullReq, "student");
        assertNotNull(pid1);

        // Start workflow with null optional fields (projectId, link, notes) and null memberUsername
        StartWorkflowRequest nullReq = new StartWorkflowRequest("TSK-106", null, null, null);
        String pid2 = workflowService.startTaskApprovalWorkflow(nullReq, null);
        assertNotNull(pid2);

        // Review with approved=false and explicit feedback specifically for pid1
        var leaderTask1 = workflowService.getPendingLeaderTasks().stream()
                .filter(t -> pid1.equals(t.getProcessInstanceId()))
                .findFirst().orElseThrow();
        String camundaTaskId = leaderTask1.getCamundaTaskId();

        ReviewWorkflowRequest reworkReq = new ReviewWorkflowRequest(false, "Needs more unit tests");
        workflowService.reviewTask(camundaTaskId, reworkReq, "leader_user");

        // Query pending rework tasks with memberUsername filter
        var reworkTasks = workflowService.getPendingMemberReworkTasks("student");
        assertNotNull(reworkTasks);
        var reworkTask1 = reworkTasks.stream()
                .filter(t -> pid1.equals(t.getProcessInstanceId()))
                .findFirst().orElseThrow();
        String reworkTaskId = reworkTask1.getCamundaTaskId();

        // Resubmit with null updatedNotes
        workflowService.resubmitReworkTask(reworkTaskId, null);

        // Re-review with approved=true and null feedback
        var leaderTaskAgain = workflowService.getPendingLeaderTasks().stream()
                .filter(t -> pid1.equals(t.getProcessInstanceId()))
                .findFirst().orElseThrow();

        ReviewWorkflowRequest approveReq = new ReviewWorkflowRequest(true, null);
        workflowService.reviewTask(leaderTaskAgain.getCamundaTaskId(), approveReq, "leader_user");

        // getPendingMemberReworkTasks with null and empty username
        assertNotNull(workflowService.getPendingMemberReworkTasks(null));
        assertNotNull(workflowService.getPendingMemberReworkTasks("   "));

        // Process definitions & history
        assertNotNull(workflowService.getProcessDefinitions());
        assertNotNull(workflowService.getProcessHistory(pid1));
    }

    @Test
    @DisplayName("TaskCompletionDelegate: test both execution branches (with and without taskId)")
    void testTaskCompletionDelegate() throws Exception {
        TaskCompletionDelegate delegate = new TaskCompletionDelegate();
        TeamFlowService mockTfs = mock(TeamFlowService.class);
        ReflectionTestUtils.setField(delegate, "teamFlowService", mockTfs);

        DelegateExecution execution = mock(DelegateExecution.class);
        when(execution.getVariable("taskId")).thenReturn("TSK-101");
        when(execution.getVariable("projectId")).thenReturn("PRJ-01");
        when(execution.getVariable("leaderFeedback")).thenReturn("Good job");

        delegate.execute(execution);
        verify(mockTfs).completeTaskByWorkflow("TSK-101");
        verify(execution).setVariable("completedSuccessfully", true);

        // Branch where taskId is null
        DelegateExecution executionNullTask = mock(DelegateExecution.class);
        when(executionNullTask.getVariable("taskId")).thenReturn(null);
        delegate.execute(executionNullTask);
        verify(executionNullTask).setVariable("completedSuccessfully", true);
    }
}
