package com.example.jiraiya;

import com.example.jiraiya.entity.*;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.service.CustomUserDetailsService;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

public class TeamFlowServiceOptimizationTest {

    private TeamFlowService teamFlowService;

    @BeforeEach
    void setUp() {
        teamFlowService = new TeamFlowService();
        teamFlowService.initSampleData();
    }

    // ==========================================
    // 1. PROJECT MANAGEMENT & FILTERING TESTS
    // ==========================================

    @Test
    @DisplayName("getAllProjects returns all loaded projects")
    void testGetAllProjects() {
        List<Project> list = teamFlowService.getAllProjects();
        assertNotNull(list);
        assertTrue(list.size() >= 2);
    }

    @Test
    @DisplayName("getProjectsForUser with ADMIN or LECTURER returns all projects")
    void testGetProjectsForUser_AdminAndLecturer() {
        List<Project> adminList = teamFlowService.getProjectsForUser("any_admin", "ROLE_ADMIN");
        List<Project> lecturerList = teamFlowService.getProjectsForUser("any_lecturer", "ROLE_LECTURER");
        List<Project> allList = teamFlowService.getAllProjects();

        assertEquals(allList.size(), adminList.size());
        assertEquals(allList.size(), lecturerList.size());
    }

    @Test
    @DisplayName("getProjectsForUser with null username returns empty list")
    void testGetProjectsForUser_NullUsername() {
        List<Project> result = teamFlowService.getProjectsForUser(null, "ROLE_STUDENT");
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("getProjectsForUser filters by leader and member affiliation")
    void testGetProjectsForUser_StudentAffiliation() {
        List<Project> studentProjects = teamFlowService.getProjectsForUser("student", "ROLE_STUDENT");
        assertNotNull(studentProjects);
        assertFalse(studentProjects.isEmpty());

        List<Project> unknownProjects = teamFlowService.getProjectsForUser("unknown_stranger_user", "ROLE_STUDENT");
        assertNotNull(unknownProjects);
        assertTrue(unknownProjects.isEmpty());
    }

    @Test
    @DisplayName("getProjectById with null and non-existent id")
    void testGetProjectById_EdgeCases() {
        assertNull(teamFlowService.getProjectById(null));
        assertNull(teamFlowService.getProjectById("NON_EXISTENT_PRJ"));
        Project existing = teamFlowService.getProjectById("PRJ-01");
        assertNotNull(existing);
        assertEquals("PRJ-01", existing.getId());
    }

    @Test
    @DisplayName("createProject validation and full property population")
    void testCreateProject_SuccessAndValidation() {
        // Validation: null wrapper
        BusinessException ex1 = assertThrows(BusinessException.class, () ->
                teamFlowService.createProject(null, "creator", "Creator User"));
        assertTrue(ex1.getMessage().contains("Tên dự án không được để trống"));

        // Validation: empty name
        ProjectWrapper emptyNameWrapper = new ProjectWrapper();
        emptyNameWrapper.setName("   ");
        BusinessException ex2 = assertThrows(BusinessException.class, () ->
                teamFlowService.createProject(emptyNameWrapper, "creator", "Creator User"));
        assertTrue(ex2.getMessage().contains("Tên dự án không được để trống"));

        // Success: explicit ID and all fields
        ProjectWrapper fullWrapper = new ProjectWrapper();
        fullWrapper.setId("PRJ-TEST-99");
        fullWrapper.setName("AI Project Management");
        fullWrapper.setCode("CS-2026");
        fullWrapper.setCourseName("Agile Methodologies");
        fullWrapper.setDescription("Testing automated project creation");
        fullWrapper.setStatus("IN_PROGRESS");
        fullWrapper.setProgress(25);
        fullWrapper.setLeaderUsername("lead_dev");
        fullWrapper.setLeaderName("Lead Developer");
        fullWrapper.setLecturerEmail("mentor@university.edu");
        fullWrapper.setStartDate("2026-11-01");
        fullWrapper.setDueDate("2026-12-31");

        Project created = teamFlowService.createProject(fullWrapper, "creator", "Creator Name");
        assertNotNull(created);
        assertEquals("PRJ-TEST-99", created.getId());
        assertEquals("AI Project Management", created.getName());
        assertEquals("CS-2026", created.getCode());
        assertEquals("lead_dev", created.getLeaderUsername());

        // Verify leader was auto-added to member list
        List<ProjectMember> members = teamFlowService.getMembersByProjectId("PRJ-TEST-99");
        assertNotNull(members);
        assertEquals(1, members.size());
        assertEquals("lead_dev", members.get(0).getUsername());
        assertEquals("LEADER", members.get(0).getRoleInGroup());

        // Success: auto-generated ID and default fields
        ProjectWrapper autoWrapper = new ProjectWrapper();
        autoWrapper.setName("Auto Generated ID Project");
        Project autoCreated = teamFlowService.createProject(autoWrapper, "default_user", "Default Name");
        assertNotNull(autoCreated);
        assertTrue(autoCreated.getId().startsWith("PRJ-"));
        assertEquals("HP2026", autoCreated.getCode());
        assertEquals("default_user", autoCreated.getLeaderUsername());

        // Validation: duplicate project name (case-insensitive / extra whitespace) is rejected on create & update
        ProjectWrapper dupWrapper = new ProjectWrapper();
        dupWrapper.setName("  ai   project management ");
        BusinessException dupEx = assertThrows(BusinessException.class, () ->
                teamFlowService.createProject(dupWrapper, "another_user", "Another"));
        assertTrue(dupEx.getMessage().contains("đã tồn tại"));

        ProjectWrapper dupUpdateWrapper = new ProjectWrapper();
        dupUpdateWrapper.setName("AI PROJECT MANAGEMENT");
        assertThrows(BusinessException.class, () ->
                teamFlowService.updateProject(autoCreated.getId(), dupUpdateWrapper));

        // Updating the same project keeping its own name succeeds
        ProjectWrapper sameNameUpdate = new ProjectWrapper();
        sameNameUpdate.setName("Auto Generated ID Project");
        assertDoesNotThrow(() -> teamFlowService.updateProject(autoCreated.getId(), sameNameUpdate));
    }

    @Test
    @DisplayName("updateProject updates all fields and throws exception on missing id")
    void testUpdateProject_SuccessAndNotFound() {
        BusinessException ex = assertThrows(BusinessException.class, () ->
                teamFlowService.updateProject("INVALID-PRJ", new ProjectWrapper()));
        assertTrue(ex.getMessage().contains("Không tìm thấy dự án"));

        ProjectWrapper updateData = new ProjectWrapper();
        updateData.setName("Updated Project Name");
        updateData.setCode("CODE-UPD");
        updateData.setCourseName("Updated Course");
        updateData.setDescription("Updated Description");
        updateData.setStatus("COMPLETED");
        updateData.setProgress(100);
        updateData.setLecturerEmail("newlecturer@edu.vn");
        updateData.setStartDate("2026-01-01");
        updateData.setDueDate("2026-06-30");
        updateData.setLeaderUsername("new_leader");
        updateData.setLeaderName("New Leader Name");

        Project updated = teamFlowService.updateProject("PRJ-01", updateData);
        assertNotNull(updated);
        assertEquals("Updated Project Name", updated.getName());
        assertEquals("CODE-UPD", updated.getCode());
        assertEquals("COMPLETED", updated.getStatus());
        assertEquals(100, updated.getProgress());
        assertEquals("new_leader", updated.getLeaderUsername());
    }

    @Test
    @DisplayName("deleteProject removes project and cascades to members, tasks, events, chat")
    void testDeleteProject_SuccessAndNotFound() {
        assertFalse(teamFlowService.deleteProject("NON_EXISTENT_ID"));

        // Create temporary project
        ProjectWrapper wrapper = new ProjectWrapper();
        wrapper.setId("PRJ-TEMP-DEL");
        wrapper.setName("Temporary Project For Deletion");
        teamFlowService.createProject(wrapper, "user_del", "Delete User");

        // Add task to it
        TaskWrapper tw = new TaskWrapper();
        tw.setId("TSK-TEMP-DEL");
        tw.setProjectId("PRJ-TEMP-DEL");
        tw.setTitle("Temp Task");
        teamFlowService.createTask(tw, "user_del");

        // Delete project
        boolean deleted = teamFlowService.deleteProject("PRJ-TEMP-DEL");
        assertTrue(deleted);
        assertNull(teamFlowService.getProjectById("PRJ-TEMP-DEL"));
        assertTrue(teamFlowService.getMembersByProjectId("PRJ-TEMP-DEL").isEmpty());
    }

    // ==========================================
    // 2. MEMBER & GROUP RBAC TESTS
    // ==========================================

    @Test
    @DisplayName("getMembersByProjectId with non-existent project returns empty list")
    void testGetMembersByProjectId_NonExistent() {
        List<ProjectMember> list = teamFlowService.getMembersByProjectId("PRJ-NON-EXISTENT");
        assertNotNull(list);
        assertTrue(list.isEmpty());
    }

    @Test
    @DisplayName("addMember validations: null wrapper, null username, duplicate member")
    void testAddMember_Validations() {
        assertThrows(BusinessException.class, () -> teamFlowService.addMember("PRJ-01", null));

        MemberWrapper nullUserWrapper = new MemberWrapper();
        assertThrows(BusinessException.class, () -> teamFlowService.addMember("PRJ-01", nullUserWrapper));

        // Duplicate member
        MemberWrapper dup = new MemberWrapper("student", "Duplicate User", "SV001", "MEMBER");
        BusinessException exDup = assertThrows(BusinessException.class, () ->
                teamFlowService.addMember("PRJ-01", dup));
        assertTrue(exDup.getMessage().contains("Thành viên này đã có"));
    }

    @Test
    @DisplayName("addMember success with default values")
    void testAddMember_Success() {
        MemberWrapper wrapper = new MemberWrapper();
        wrapper.setUsername("brand_new_member");
        // No full name or student ID provided -> should use defaults
        ProjectMember added = teamFlowService.addMember("PRJ-01", wrapper);

        assertNotNull(added);
        assertEquals("brand_new_member", added.getUsername());
        assertEquals("brand_new_member", added.getFullName());
        assertEquals("MEMBER", added.getRoleInGroup());
        assertTrue(added.getStudentId().startsWith("SV"));
    }

    @Test
    @DisplayName("updateMemberRole validations and leader role elevation")
    void testUpdateMemberRole_ValidationsAndLeaderElevation() {
        // Missing project
        assertThrows(BusinessException.class, () ->
                teamFlowService.updateMemberRole("NON_EXIST_PRJ", "student", "LEADER"));

        // Non-existent member
        assertThrows(BusinessException.class, () ->
                teamFlowService.updateMemberRole("PRJ-01", "ghost_user", "LEADER"));

        // Update existing member to LEADER -> check project leader is updated
        ProjectMember updated = teamFlowService.updateMemberRole("PRJ-01", "student", "LEADER");
        assertNotNull(updated);
        assertEquals("LEADER", updated.getRoleInGroup());

        Project prj = teamFlowService.getProjectById("PRJ-01");
        assertEquals("student", prj.getLeaderUsername());

        // Update back to MEMBER
        ProjectMember memberBack = teamFlowService.updateMemberRole("PRJ-01", "student", "MEMBER");
        assertEquals("MEMBER", memberBack.getRoleInGroup());
    }

    @Test
    @DisplayName("removeMember success and failure paths")
    void testRemoveMember() {
        assertFalse(teamFlowService.removeMember("NON_EXIST_PRJ", "student"));
        assertFalse(teamFlowService.removeMember("PRJ-01", "ghost_user_not_in_group"));

        // Add member then remove
        MemberWrapper mw = new MemberWrapper("to_be_removed", "Remove Me", "SV999", "MEMBER");
        teamFlowService.addMember("PRJ-01", mw);
        boolean removed = teamFlowService.removeMember("PRJ-01", "to_be_removed");
        assertTrue(removed);
    }

    // ==========================================
    // 3. TASK CRUD, FILTERING & CAMUNDA LOCK TESTS
    // ==========================================

    @Test
    @DisplayName("getTasks filtering with various parameter combinations")
    void testGetTasks_Filtering() {
        // All tasks
        List<TaskItem> all = teamFlowService.getTasks(null, null, null);
        assertNotNull(all);
        assertFalse(all.isEmpty());

        // Empty string filters
        List<TaskItem> emptyFilter = teamFlowService.getTasks("  ", "  ", "  ");
        assertEquals(all.size(), emptyFilter.size());

        // Filter by projectId
        List<TaskItem> prj2Tasks = teamFlowService.getTasks("PRJ-02", null, null);
        assertNotNull(prj2Tasks);
        assertTrue(prj2Tasks.stream().allMatch(t -> "PRJ-02".equalsIgnoreCase(t.getProjectId())));

        // Filter by status
        List<TaskItem> todoTasks = teamFlowService.getTasks(null, "TODO", null);
        assertNotNull(todoTasks);
        assertTrue(todoTasks.stream().allMatch(t -> "TODO".equalsIgnoreCase(t.getStatus())));

        // Filter by assignee
        List<TaskItem> assignedTasks = teamFlowService.getTasks(null, null, "student");
        assertNotNull(assignedTasks);
        assertTrue(assignedTasks.stream().allMatch(t -> t.getAssignedTo().toLowerCase().contains("student")));
    }

    @Test
    @DisplayName("getTaskById with valid and invalid IDs")
    void testGetTaskById() {
        assertNull(teamFlowService.getTaskById("NON-EXISTENT-TSK"));
        TaskItem t = teamFlowService.getTaskById("TSK-101");
        assertNotNull(t);
        assertEquals("TSK-101", t.getId());
    }

    @Test
    @DisplayName("createTask validation and Jira Issue fields population")
    void testCreateTask_ValidationsAndJiraFields() {
        // Validation: null wrapper
        assertThrows(BusinessException.class, () -> teamFlowService.createTask(null, "user"));

        // Validation: empty title
        TaskWrapper emptyTitle = new TaskWrapper();
        emptyTitle.setTitle("   ");
        assertThrows(BusinessException.class, () -> teamFlowService.createTask(emptyTitle, "user"));

        // Full Jira Task Creation
        TaskWrapper tw = new TaskWrapper();
        tw.setId("TSK-JIRA-999");
        tw.setProjectId("PRJ-02");
        tw.setTitle("Implement Microservices Gateway");
        tw.setDescription("Detailed description of gateway implementation");
        tw.setAssignedTo("backend_dev");
        tw.setAssignedBy("scrum_master");
        tw.setDueDate("2026-11-20");
        tw.setPriority("HIGH");
        tw.setStatus("TODO");
        tw.setChecklistJson("[{\"title\":\"Check DTO\",\"done\":true}]");
        tw.setIssueKey("TF-999");
        tw.setIssueType("STORY");
        tw.setEpicKey("TF-100");
        tw.setParentId("TSK-100");
        tw.setStoryPoints(8);
        tw.setOriginalEstimate("3d");
        tw.setRemainingEstimate("2d");
        tw.setSprintId("SPR-02");
        tw.setLabels("backend,gateway,security");
        tw.setComponents("Auth,Gateway");
        tw.setFixVersion("v1.0.0");
        tw.setReporter("scrum_master");
        tw.setResolution("UNRESOLVED");
        tw.setLinksJson("[]");

        TaskItem created = teamFlowService.createTask(tw, "creator");
        assertNotNull(created);
        assertEquals("TSK-JIRA-999", created.getId());
        assertEquals("TF-999", created.getIssueKey());
        assertEquals("STORY", created.getIssueType());
        assertEquals(Integer.valueOf(8), created.getStoryPoints());
        assertEquals("SPR-02", created.getSprintId());
        assertEquals("backend,gateway,security", created.getLabels());

        // Default fields task creation
        TaskWrapper autoTw = new TaskWrapper();
        autoTw.setTitle("Auto Jira Task");
        TaskItem autoCreated = teamFlowService.createTask(autoTw, "default_user");
        assertNotNull(autoCreated);
        assertTrue(autoCreated.getId().startsWith("TSK-"));
        assertEquals("PRJ-01", autoCreated.getProjectId());
        assertEquals("TODO", autoCreated.getStatus());
        assertEquals(Integer.valueOf(3), autoCreated.getStoryPoints());
    }

    @Test
    @DisplayName("updateTask updates all fields and enforces Camunda Lock")
    void testUpdateTask_SuccessAndCamundaLock() {
        // Non-existent
        assertThrows(BusinessException.class, () ->
                teamFlowService.updateTask("NON-EXISTENT", new TaskWrapper()));

        // Jira-style transition: IN_REVIEW -> DONE and DOING -> DONE are allowed
        TaskWrapper prepWrapper = new TaskWrapper();
        prepWrapper.setStatus("IN_REVIEW");
        teamFlowService.updateTask("TSK-102", prepWrapper);

        TaskWrapper toDoneWrapper = new TaskWrapper();
        toDoneWrapper.setStatus("DONE");
        TaskItem doneFromReview = teamFlowService.updateTask("TSK-102", toDoneWrapper);
        assertEquals("DONE", doneFromReview.getStatus());
        assertEquals("DONE", doneFromReview.getResolution());

        // Leader/QA can move DONE -> TESTING or back to DOING if rejected
        TaskWrapper toTestingWrapper = new TaskWrapper();
        toTestingWrapper.setStatus("TESTING");
        TaskItem testingFromDone = teamFlowService.updateTask("TSK-102", toTestingWrapper);
        assertEquals("TESTING", testingFromDone.getStatus());

        // Normal update with all fields
        TaskWrapper fullUpdate = new TaskWrapper();
        fullUpdate.setStatus("DOING");
        fullUpdate.setTitle("Updated Title");
        fullUpdate.setDescription("Updated Description");
        fullUpdate.setAssignedTo("new_assignee");
        fullUpdate.setDueDate("2026-12-12");
        fullUpdate.setPriority("URGENT");
        fullUpdate.setChecklistJson("[]");
        fullUpdate.setIssueKey("TF-UPD");
        fullUpdate.setIssueType("BUG");
        fullUpdate.setEpicKey("EPIC-1");
        fullUpdate.setParentId("PARENT-1");
        fullUpdate.setStoryPoints(13);
        fullUpdate.setOriginalEstimate("5d");
        fullUpdate.setRemainingEstimate("1d");
        fullUpdate.setSprintId("SPR-01");
        fullUpdate.setLabels("bugfix");
        fullUpdate.setComponents("UI");
        fullUpdate.setFixVersion("v1.1");
        fullUpdate.setReporter("qa_lead");
        fullUpdate.setResolution("UNRESOLVED");
        fullUpdate.setLinksJson("[]");

        TaskItem updated = teamFlowService.updateTask("TSK-102", fullUpdate);
        assertNotNull(updated);
        assertEquals("DOING", updated.getStatus());
        assertEquals("Updated Title", updated.getTitle());
        assertEquals(Integer.valueOf(13), updated.getStoryPoints());
        assertEquals("BUG", updated.getIssueType());
    }

    @Test
    @DisplayName("updateTaskStatus supports Jira-style DONE before TESTING and rejects skipping from TODO")
    void testUpdateTaskStatus() {
        // Non-existent
        assertThrows(BusinessException.class, () ->
                teamFlowService.updateTaskStatus("NON-EXISTENT", "DONE"));

        // TSK-103 is IN_REVIEW -> moving directly to DONE is allowed, and DONE can return to DOING or move to TESTING
        TaskItem doneFromReview = teamFlowService.updateTaskStatus("TSK-103", "DONE");
        assertEquals("DONE", doneFromReview.getStatus());
        assertEquals("DONE", doneFromReview.getResolution());

        // Leader pulls DONE back to DOING (In Progress) when rejecting
        TaskItem doingTask = teamFlowService.updateTaskStatus("TSK-103", "DOING");
        assertEquals("DOING", doingTask.getStatus());
        assertEquals("UNRESOLVED", doingTask.getResolution());

        // Direct DOING -> DONE is allowed (Jira-style)
        TaskItem doneFromDoing = teamFlowService.updateTaskStatus("TSK-103", "DONE");
        assertEquals("DONE", doneFromDoing.getStatus());
        assertEquals("TESTING", teamFlowService.updateTaskStatus("TSK-103", "TESTING").getStatus());

        // TSK-105 starts at TODO: skipping TODO -> DONE / IN_REVIEW / TESTING must throw BusinessException
        assertThrows(BusinessException.class, () -> teamFlowService.updateTaskStatus("TSK-105", "DONE"));
        assertThrows(BusinessException.class, () -> teamFlowService.updateTaskStatus("TSK-105", "IN_REVIEW"));
        assertThrows(BusinessException.class, () -> teamFlowService.updateTaskStatus("TSK-105", "TESTING"));

        // Full Jira progression: TODO -> DOING -> DONE -> TESTING -> DONE
        assertEquals("DOING", teamFlowService.updateTaskStatus("TSK-105", "DOING").getStatus());
        assertEquals("DONE", teamFlowService.updateTaskStatus("TSK-105", "DONE").getStatus());
        assertEquals("TESTING", teamFlowService.updateTaskStatus("TSK-105", "TESTING").getStatus());
        TaskItem doneTask = teamFlowService.updateTaskStatus("TSK-105", "DONE");
        assertEquals("DONE", doneTask.getStatus());
        assertEquals("DONE", doneTask.getResolution());
    }

    @Test
    @DisplayName("completeTaskByWorkflow sets status and resolution to DONE")
    void testCompleteTaskByWorkflow() {
        assertThrows(BusinessException.class, () ->
                teamFlowService.completeTaskByWorkflow("NON-EXISTENT"));

        TaskItem completed = teamFlowService.completeTaskByWorkflow("TSK-104");
        assertNotNull(completed);
        assertEquals("DONE", completed.getStatus());
        assertEquals("DONE", completed.getResolution());
    }

    @Test
    @DisplayName("deleteTask removes task and handles non-existent ID")
    void testDeleteTask() {
        assertFalse(teamFlowService.deleteTask("NON-EXISTENT"));
        assertTrue(teamFlowService.deleteTask("TSK-104"));
        assertNull(teamFlowService.getTaskById("TSK-104"));
    }

    // ==========================================
    // 4. SPRINT (SCRUM) MANAGEMENT TESTS
    // ==========================================

    @Test
    @DisplayName("getSprints returns sprints sorted by sequence and filtered by project")
    void testGetSprints() {
        List<Sprint> allSprints = teamFlowService.getSprints(null);
        assertNotNull(allSprints);
        assertTrue(allSprints.size() >= 2);

        // Verify sorted by sequence
        for (int i = 0; i < allSprints.size() - 1; i++) {
            assertTrue(allSprints.get(i).getSequence() <= allSprints.get(i + 1).getSequence());
        }

        // Filter by projectId
        List<Sprint> prj1Sprints = teamFlowService.getSprints("PRJ-01");
        assertNotNull(prj1Sprints);
        assertTrue(prj1Sprints.stream().allMatch(s -> "PRJ-01".equalsIgnoreCase(s.getProjectId())));
    }

    @Test
    @DisplayName("getSprintById with valid and invalid IDs")
    void testGetSprintById() {
        assertNull(teamFlowService.getSprintById("NON-EXISTENT-SPRINT"));
        Sprint s = teamFlowService.getSprintById("SPR-01");
        assertNotNull(s);
        assertEquals("SPR-01", s.getId());
    }

    @Test
    @DisplayName("createSprint validations and property initialization")
    void testCreateSprint() {
        // Validation: null wrapper
        assertThrows(BusinessException.class, () -> teamFlowService.createSprint(null));

        // Validation: empty name
        SprintWrapper emptyName = new SprintWrapper();
        emptyName.setName("   ");
        assertThrows(BusinessException.class, () -> teamFlowService.createSprint(emptyName));

        // Explicit ID and full fields
        SprintWrapper full = new SprintWrapper();
        full.setId("SPR-99");
        full.setProjectId("PRJ-02");
        full.setName("Sprint 99 - Final Polish");
        full.setGoal("Complete all acceptance tests");
        full.setStartDate("2026-11-10");
        full.setEndDate("2026-11-24");
        full.setStatus("ACTIVE");
        full.setSequence(99);

        Sprint created = teamFlowService.createSprint(full);
        assertNotNull(created);
        assertEquals("SPR-99", created.getId());
        assertEquals("Sprint 99 - Final Polish", created.getName());
        assertEquals("ACTIVE", created.getStatus());
        assertEquals(99, created.getSequence());

        // Auto ID sprint
        SprintWrapper auto = new SprintWrapper();
        auto.setName("Auto Sequence Sprint");
        Sprint autoCreated = teamFlowService.createSprint(auto);
        assertNotNull(autoCreated);
        assertTrue(autoCreated.getId().startsWith("SPR-0"));
        assertEquals("FUTURE", autoCreated.getStatus());
    }

    @Test
    @DisplayName("updateSprint updates all fields and throws exception on missing id")
    void testUpdateSprint() {
        assertThrows(BusinessException.class, () ->
                teamFlowService.updateSprint("NON-EXISTENT", new SprintWrapper()));

        SprintWrapper update = new SprintWrapper();
        update.setName("Updated Sprint 1");
        update.setGoal("Updated Sprint Goal");
        update.setStartDate("2026-10-05");
        update.setEndDate("2026-10-25");
        update.setStatus("CLOSED");
        update.setSequence(10);

        Sprint updated = teamFlowService.updateSprint("SPR-01", update);
        assertNotNull(updated);
        assertEquals("Updated Sprint 1", updated.getName());
        assertEquals("CLOSED", updated.getStatus());
        assertEquals(10, updated.getSequence());
    }

    @Test
    @DisplayName("deleteSprint removes sprint and handles non-existent ID")
    void testDeleteSprint() {
        assertFalse(teamFlowService.deleteSprint("NON-EXISTENT"));
        assertTrue(teamFlowService.deleteSprint("SPR-01"));
        assertNull(teamFlowService.getSprintById("SPR-01"));
    }

    // ==========================================
    // 5. REPOSITORY, EVENT & CHAT TESTS
    // ==========================================

    @Test
    @DisplayName("getRepositories and getRepositoryById")
    void testRepositories_Get() {
        List<Repository> repos = teamFlowService.getRepositories(null);
        assertNotNull(repos);
        assertFalse(repos.isEmpty());

        List<Repository> prj1Repos = teamFlowService.getRepositories("PRJ-01");
        assertNotNull(prj1Repos);

        assertNull(teamFlowService.getRepositoryById("NON-EXISTENT-REPO"));
    }

    @Test
    @DisplayName("createRepository validation and ID generation")
    void testCreateRepository() {
        assertThrows(BusinessException.class, () -> teamFlowService.createRepository(null));

        Repository emptyName = new Repository();
        emptyName.setName("   ");
        assertThrows(BusinessException.class, () -> teamFlowService.createRepository(emptyName));

        // Auto ID
        Repository repo = new Repository();
        repo.setName("auto-id-repo");
        repo.setProjectId("PRJ-01");
        repo.setCloneUrl("https://github.com/teamflow/auto-id-repo");
        Repository created = teamFlowService.createRepository(repo);
        assertNotNull(created);
        assertTrue(created.getId().startsWith("REPO-0"));

        // Explicit ID
        Repository explicitRepo = new Repository();
        explicitRepo.setId("REPO-CUSTOM");
        explicitRepo.setName("custom-repo");
        Repository customCreated = teamFlowService.createRepository(explicitRepo);
        assertEquals("REPO-CUSTOM", customCreated.getId());
    }

    @Test
    @DisplayName("getAllEvents, createEvent and deleteEvent")
    void testEvents_Lifecycle() {
        List<ProjectEvent> events = teamFlowService.getAllEvents("PRJ-01");
        assertNotNull(events);

        // Validation
        assertThrows(BusinessException.class, () -> teamFlowService.createEvent(null));
        EventWrapper emptyTitle = new EventWrapper();
        assertThrows(BusinessException.class, () -> teamFlowService.createEvent(emptyTitle));

        // Explicit ID
        EventWrapper ew = new EventWrapper();
        ew.setId("EVT-99");
        ew.setProjectId("PRJ-01");
        ew.setTitle("Sprint Review Meeting");
        ew.setEventDate("2026-11-20 14:00");
        ew.setEventType("MEETING");
        ew.setLocation("Room 402");

        ProjectEvent created = teamFlowService.createEvent(ew);
        assertNotNull(created);
        assertEquals("EVT-99", created.getId());
        assertEquals("Sprint Review Meeting", created.getTitle());

        // Auto ID
        EventWrapper autoEw = new EventWrapper();
        autoEw.setTitle("Auto Event");
        ProjectEvent autoCreated = teamFlowService.createEvent(autoEw);
        assertNotNull(autoCreated);
        assertTrue(autoCreated.getId().startsWith("EVT-"));

        // Delete
        assertTrue(teamFlowService.deleteEvent("EVT-99"));
        assertFalse(teamFlowService.deleteEvent("EVT-NON-EXISTENT"));
    }

    @Test
    @DisplayName("getChatMessages and sendChatMessage")
    void testChatMessages() {
        // Empty check on unknown project
        List<ChatMessageItem> emptyList = teamFlowService.getChatMessages("UNKNOWN_PROJECT");
        assertNotNull(emptyList);
        assertTrue(emptyList.isEmpty());

        // Validation: null wrapper or empty content
        assertThrows(BusinessException.class, () -> teamFlowService.sendChatMessage(null, "user", "User", "MEMBER"));
        ChatMessageWrapper emptyContent = new ChatMessageWrapper();
        emptyContent.setContent("   ");
        assertThrows(BusinessException.class, () -> teamFlowService.sendChatMessage(emptyContent, "user", "User", "MEMBER"));

        // Success send
        ChatMessageWrapper validMsg = new ChatMessageWrapper("PRJ-01", "Hello team, Sprint 2 has started!");
        ChatMessageItem sent = teamFlowService.sendChatMessage(validMsg, "student", "Nguyen Minh Anh", "LEADER");

        assertNotNull(sent);
        assertTrue(sent.getId().startsWith("MSG-"));
        assertEquals("PRJ-01", sent.getProjectId());
        assertEquals("student", sent.getSenderUsername());
        assertEquals("Nguyen Minh Anh", sent.getSenderName());
        assertEquals("Hello team, Sprint 2 has started!", sent.getContent());

        // Verify message is in project chat list
        List<ChatMessageItem> msgs = teamFlowService.getChatMessages("PRJ-01");
        assertTrue(msgs.stream().anyMatch(m -> m.getId().equals(sent.getId())));

        // Default fields send
        ChatMessageWrapper defaultMsg = new ChatMessageWrapper(null, "Default msg");
        ChatMessageItem defaultSent = teamFlowService.sendChatMessage(defaultMsg, null, null, null);
        assertNotNull(defaultSent);
        assertEquals("PRJ-01", defaultSent.getProjectId());
        assertEquals("anonymous", defaultSent.getSenderUsername());
    }

    @Test
    @DisplayName("Standalone POJO initialization executes default seed creation paths")
    void testInitSampleData_StandalonePojo() {
        TeamFlowService standalone = new TeamFlowService();
        standalone.initSampleData();

        List<Project> projects = standalone.getAllProjects();
        assertNotNull(projects);
        assertEquals(3, projects.size());

        List<TaskItem> tasks = standalone.getTasks(null, null, null);
        assertNotNull(tasks);
        assertTrue(tasks.size() >= 10);

        List<Sprint> sprints = standalone.getSprints("PRJ-01");
        assertNotNull(sprints);
        assertEquals(3, sprints.size());

        List<Repository> repos = standalone.getRepositories("PRJ-01");
        assertNotNull(repos);
        assertEquals(2, repos.size());

        List<ProjectMember> members = standalone.getMembersByProjectId("PRJ-01");
        assertNotNull(members);
        assertEquals(5, members.size());

        List<ProjectEvent> events = standalone.getAllEvents("PRJ-01");
        assertNotNull(events);
        assertFalse(events.isEmpty());

        List<ChatMessageItem> chat = standalone.getChatMessages("PRJ-01");
        assertNotNull(chat);
        assertFalse(chat.isEmpty());
    }

    @Test
    @DisplayName("Exhaustive branch coverage: individual field updates and null optional fields")
    void testBranchCoverage_ExhaustiveNullAndIndividualFieldUpdates() {
        // 1. Partial Project Updates (testing each individual null branch)
        ProjectWrapper pNameOnly = new ProjectWrapper();
        pNameOnly.setName("Updated P1 Name");
        teamFlowService.updateProject("PRJ-01", pNameOnly);

        ProjectWrapper pCodeOnly = new ProjectWrapper();
        pCodeOnly.setCode("NEW-CODE");
        teamFlowService.updateProject("PRJ-01", pCodeOnly);

        ProjectWrapper pCourseOnly = new ProjectWrapper();
        pCourseOnly.setCourseName("New Course");
        teamFlowService.updateProject("PRJ-01", pCourseOnly);

        ProjectWrapper pDescOnly = new ProjectWrapper();
        pDescOnly.setDescription("New Desc");
        teamFlowService.updateProject("PRJ-01", pDescOnly);

        ProjectWrapper pStatusOnly = new ProjectWrapper();
        pStatusOnly.setStatus("IN_PROGRESS");
        teamFlowService.updateProject("PRJ-01", pStatusOnly);

        ProjectWrapper pProgressOnly = new ProjectWrapper();
        pProgressOnly.setProgress(80);
        teamFlowService.updateProject("PRJ-01", pProgressOnly);

        ProjectWrapper pEmailOnly = new ProjectWrapper();
        pEmailOnly.setLecturerEmail("prof@school.edu");
        teamFlowService.updateProject("PRJ-01", pEmailOnly);

        ProjectWrapper pDatesOnly = new ProjectWrapper();
        pDatesOnly.setStartDate("2026-02-01");
        pDatesOnly.setDueDate("2026-08-01");
        teamFlowService.updateProject("PRJ-01", pDatesOnly);

        ProjectWrapper pLeaderOnly = new ProjectWrapper();
        pLeaderOnly.setLeaderUsername("lead_user");
        pLeaderOnly.setLeaderName("Lead Full Name");
        teamFlowService.updateProject("PRJ-01", pLeaderOnly);

        // 2. Partial Task Updates (testing each individual null branch)
        TaskWrapper tTitleOnly = new TaskWrapper();
        tTitleOnly.setTitle("Task New Title");
        teamFlowService.updateTask("TSK-101", tTitleOnly);

        TaskWrapper tDescOnly = new TaskWrapper();
        tDescOnly.setDescription("Task New Desc");
        teamFlowService.updateTask("TSK-101", tDescOnly);

        TaskWrapper tAssignedOnly = new TaskWrapper();
        tAssignedOnly.setAssignedTo("worker1");
        teamFlowService.updateTask("TSK-101", tAssignedOnly);

        TaskWrapper tDueOnly = new TaskWrapper();
        tDueOnly.setDueDate("2026-12-01");
        teamFlowService.updateTask("TSK-101", tDueOnly);

        TaskWrapper tPrioOnly = new TaskWrapper();
        tPrioOnly.setPriority("LOW");
        teamFlowService.updateTask("TSK-101", tPrioOnly);

        TaskWrapper tChecklistOnly = new TaskWrapper();
        tChecklistOnly.setChecklistJson("[{\"item\":\"done\"}]");
        teamFlowService.updateTask("TSK-101", tChecklistOnly);

        TaskWrapper tJiraFields = new TaskWrapper();
        tJiraFields.setIssueKey("TF-UPDATED");
        tJiraFields.setIssueType("STORY");
        tJiraFields.setEpicKey("EPIC-2");
        tJiraFields.setParentId("PARENT-2");
        tJiraFields.setStoryPoints(7);
        tJiraFields.setOriginalEstimate("4d");
        tJiraFields.setRemainingEstimate("1d");
        tJiraFields.setSprintId("SPR-02");
        tJiraFields.setLabels("frontend,css");
        tJiraFields.setComponents("UI-Kit");
        tJiraFields.setFixVersion("2.0");
        tJiraFields.setReporter("scrum_leader");
        tJiraFields.setResolution("FIXED");
        tJiraFields.setLinksJson("[]");
        teamFlowService.updateTask("TSK-101", tJiraFields);

        // 3. Partial Sprint Updates
        SprintWrapper sGoalOnly = new SprintWrapper();
        sGoalOnly.setGoal("Updated Sprint Goal Only");
        teamFlowService.updateSprint("SPR-02", sGoalOnly);

        SprintWrapper sDatesOnly = new SprintWrapper();
        sDatesOnly.setStartDate("2026-10-20");
        sDatesOnly.setEndDate("2026-11-10");
        teamFlowService.updateSprint("SPR-02", sDatesOnly);

        SprintWrapper sSeqOnly = new SprintWrapper();
        sSeqOnly.setSequence(5);
        teamFlowService.updateSprint("SPR-02", sSeqOnly);

        // 4. Role branches in getProjectsForUser
        List<Project> nullRole = teamFlowService.getProjectsForUser("student", null);
        assertNotNull(nullRole);

        // 5. Default creation with all optional fields null
        TaskWrapper tMinimal = new TaskWrapper();
        tMinimal.setTitle("Minimal Task");
        TaskItem minTask = teamFlowService.createTask(tMinimal, "author");
        assertNotNull(minTask);
        assertEquals("PRJ-01", minTask.getProjectId());
        assertEquals("TASK", minTask.getIssueType());
        assertEquals(Integer.valueOf(3), minTask.getStoryPoints());
        assertEquals("author", minTask.getAssignedTo());

        SprintWrapper sMinimal = new SprintWrapper();
        sMinimal.setName("Minimal Sprint");
        Sprint minSprint = teamFlowService.createSprint(sMinimal);
        assertNotNull(minSprint);
        assertEquals("PRJ-01", minSprint.getProjectId());
        assertEquals("FUTURE", minSprint.getStatus());

        ProjectEvent minEvent = teamFlowService.createEvent(new EventWrapper("PRJ-01", "Minimal Event", null, null, null));
        assertNotNull(minEvent);
        assertEquals("DEADLINE", minEvent.getEventType());
    }

    // ==========================================
    // 7. ENTITY MANAGER PERSISTENCE & FAULT TOLERANCE TESTS
    // ==========================================

    @Test
    @DisplayName("EntityManager persistence calls executed during CRUD operations")
    void testEntityManagerCRUD_AllSuccessPaths() {
        EntityManager mockEm = mock(EntityManager.class);
        ReflectionTestUtils.setField(teamFlowService, "entityManager", mockEm);

        Sprint managedSprint = new Sprint("SPR-01", "PRJ-01", "Sprint 1", "Goal", "2026-10-01", "2026-10-14", "ACTIVE", 1);
        TaskItem managedTask = new TaskItem("TSK-101", "PRJ-01", "Task 1", "Desc", "assignee", "reporter", "2026-10-10", "HIGH", "TODO");
        Repository managedRepo = new Repository("REPO-01", "PRJ-01", "teamflow-core", "Desc", "PUBLIC", "Java", "main", "https://github.com/repo.git", "GIT");
        ProjectMember managedMember = new ProjectMember("MBR-01", "PRJ-01", "student", "Nguyen Van A", "SV001", "MEMBER");

        when(mockEm.find(eq(Sprint.class), anyString())).thenReturn(managedSprint);
        when(mockEm.find(eq(TaskItem.class), anyString())).thenReturn(managedTask);
        Project emProject = new Project();
        emProject.setId("PRJ-EM");
        emProject.setName("EM Project");
        emProject.setStatus("ACTIVE");
        when(mockEm.find(eq(Project.class), anyString())).thenReturn(emProject);

        // Project CRUD with EM
        ProjectWrapper pw = new ProjectWrapper();
        pw.setName("EM Project");
        pw.setCode("PRJ-EM");
        pw.setDescription("Desc");
        Project createdProj = teamFlowService.createProject(pw, "student", "Student Name");
        assertNotNull(createdProj);
        verify(mockEm, atLeastOnce()).persist(any(Project.class));

        pw.setName("EM Project Updated");
        teamFlowService.updateProject(createdProj.getId(), pw);
        verify(mockEm, atLeastOnce()).merge(any(Project.class));

        teamFlowService.deleteProject(createdProj.getId());
        verify(mockEm, atLeastOnce()).remove(any(Project.class));

        // Sprint CRUD with EM
        SprintWrapper sw = new SprintWrapper();
        sw.setProjectId("PRJ-01");
        sw.setName("Sprint EM");
        sw.setGoal("Goal");
        sw.setStartDate("2026-10-01");
        sw.setEndDate("2026-10-14");
        sw.setStatus("FUTURE");
        Sprint createdSprint = teamFlowService.createSprint(sw);
        verify(mockEm, atLeastOnce()).persist(any(Sprint.class));

        sw.setName("Sprint EM Updated");
        teamFlowService.updateSprint(createdSprint.getId(), sw);
        verify(mockEm, atLeastOnce()).merge(any(Sprint.class));

        teamFlowService.deleteSprint(createdSprint.getId());
        verify(mockEm, atLeastOnce()).remove(any(Sprint.class));

        // Task CRUD with EM
        TaskWrapper tw = new TaskWrapper();
        tw.setProjectId("PRJ-01");
        tw.setTitle("Task EM");
        tw.setDescription("Desc");
        tw.setAssignedTo("student");
        tw.setPriority("HIGH");
        tw.setStatus("TODO");
        TaskItem createdTask = teamFlowService.createTask(tw, "reporter");
        verify(mockEm, atLeastOnce()).persist(any(TaskItem.class));

        tw.setTitle("Task EM Updated");
        teamFlowService.updateTask(createdTask.getId(), tw);
        verify(mockEm, atLeastOnce()).merge(any(TaskItem.class));

        teamFlowService.deleteTask(createdTask.getId());
        verify(mockEm, atLeastOnce()).remove(any(TaskItem.class));

        // Repository CRUD
        Repository repo = new Repository("REPO-EM", "PRJ-01", "repo-em", "Desc", "PUBLIC", "Java", "main", "https://github.com/teamflow/repo-em.git", "GIT");
        Repository createdRepo = teamFlowService.createRepository(repo);
        assertNotNull(createdRepo);

        // Member CRUD
        MemberWrapper mw = new MemberWrapper("newmember", "New Member", "SV999", "MEMBER");
        ProjectMember createdMember = teamFlowService.addMember("PRJ-01", mw);
        assertNotNull(createdMember);
        assertTrue(teamFlowService.removeMember("PRJ-01", "newmember"));

        // Event CRUD
        EventWrapper ew = new EventWrapper("PRJ-01", "Deadline EM", "2026-11-01", "DEADLINE", "LMS");
        ProjectEvent createdEvent = teamFlowService.createEvent(ew);
        assertNotNull(createdEvent);
        assertTrue(teamFlowService.deleteEvent(createdEvent.getId()));
    }

    @Test
    @DisplayName("EntityManager exceptions are handled gracefully without breaking in-memory state")
    void testEntityManagerCRUD_ExceptionResilience() {
        EntityManager mockEm = mock(EntityManager.class);
        ReflectionTestUtils.setField(teamFlowService, "entityManager", mockEm);

        doThrow(new RuntimeException("Simulated DB Error")).when(mockEm).persist(any());
        doThrow(new RuntimeException("Simulated DB Error")).when(mockEm).merge(any());
        doThrow(new RuntimeException("Simulated DB Error")).when(mockEm).remove(any());
        when(mockEm.find(any(), any())).thenThrow(new RuntimeException("Simulated DB Error"));

        ProjectWrapper pw = new ProjectWrapper();
        pw.setName("Error Project");
        pw.setCode("PRJ-ERR");
        pw.setDescription("Desc");
        Project p = assertDoesNotThrow(() -> teamFlowService.createProject(pw, "student", "Student Name"));
        assertDoesNotThrow(() -> teamFlowService.updateProject(p.getId(), pw));
        assertDoesNotThrow(() -> teamFlowService.deleteProject(p.getId()));

        SprintWrapper sw = new SprintWrapper();
        sw.setProjectId("PRJ-01");
        sw.setName("Sprint Err");
        Sprint s = assertDoesNotThrow(() -> teamFlowService.createSprint(sw));
        assertDoesNotThrow(() -> teamFlowService.updateSprint(s.getId(), sw));
        assertDoesNotThrow(() -> teamFlowService.deleteSprint(s.getId()));

        TaskWrapper tw = new TaskWrapper();
        tw.setProjectId("PRJ-01");
        tw.setTitle("Task Err");
        TaskItem t = assertDoesNotThrow(() -> teamFlowService.createTask(tw, "reporter"));
        assertDoesNotThrow(() -> teamFlowService.updateTask(t.getId(), tw));
        assertDoesNotThrow(() -> teamFlowService.deleteTask(t.getId()));

        Repository repo = new Repository("REPO-ERR", "PRJ-01", "repo-err", "Desc", "PRIVATE", "Java", "main", "https://github.com/teamflow/repo-err.git", "GIT");
        assertDoesNotThrow(() -> teamFlowService.createRepository(repo));

        MemberWrapper mw = new MemberWrapper("errmember", "Err Member", "SV888", "MEMBER");
        assertDoesNotThrow(() -> teamFlowService.addMember("PRJ-01", mw));
        assertDoesNotThrow(() -> teamFlowService.removeMember("PRJ-01", "errmember"));

        EventWrapper ew = new EventWrapper("PRJ-01", "Err Event", "2026-11-01", "DEADLINE", "LMS");
        ProjectEvent e = assertDoesNotThrow(() -> teamFlowService.createEvent(ew));
        assertDoesNotThrow(() -> teamFlowService.deleteEvent(e.getId()));
    }

    @Test
    @DisplayName("initSampleData with EntityManager seed branch executes persistToDb")
    @SuppressWarnings("unchecked")
    void testInitSampleData_EntityManagerSeedBranch() {
        TeamFlowService service = new TeamFlowService();
        EntityManager mockEm = mock(EntityManager.class);
        TypedQuery<Long> mockCountQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT count(p) FROM Project p"), eq(Long.class))).thenReturn(mockCountQuery);
        when(mockCountQuery.getSingleResult()).thenReturn(0L);

        ReflectionTestUtils.setField(service, "entityManager", mockEm);
        service.initSampleData();

        verify(mockEm, atLeastOnce()).persist(any(Project.class));
        assertFalse(service.getAllProjects().isEmpty());
    }

    @Test
    @DisplayName("initSampleData with existing projects loads from Database")
    @SuppressWarnings("unchecked")
    void testInitSampleData_LoadFromDatabase() {
        TeamFlowService service = new TeamFlowService();
        EntityManager mockEm = mock(EntityManager.class);

        TypedQuery<Long> mockCountQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT count(p) FROM Project p"), eq(Long.class))).thenReturn(mockCountQuery);
        when(mockCountQuery.getSingleResult()).thenReturn(5L);

        Project dbProject = new Project();
        dbProject.setId("PRJ-DB");
        dbProject.setName("DB Project");
        dbProject.setStatus("ACTIVE");
        TypedQuery<Project> mockProjQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT p FROM Project p"), eq(Project.class))).thenReturn(mockProjQuery);
        when(mockProjQuery.getResultList()).thenReturn(Collections.singletonList(dbProject));

        TypedQuery<ProjectMember> mockMemQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT m FROM ProjectMember m"), eq(ProjectMember.class))).thenReturn(mockMemQuery);
        when(mockMemQuery.getResultList()).thenReturn(Collections.singletonList(
                new ProjectMember("MBR-DB", "PRJ-DB", "student", "SV Name", "SV01", "LEADER")));

        TypedQuery<Sprint> mockSprintQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT s FROM Sprint s"), eq(Sprint.class))).thenReturn(mockSprintQuery);
        when(mockSprintQuery.getResultList()).thenReturn(Collections.singletonList(
                new Sprint("SPR-DB", "PRJ-DB", "Sprint DB", "Goal", "2026-10-01", "2026-10-15", "ACTIVE", 1)));

        TypedQuery<TaskItem> mockTaskQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT t FROM TaskItem t"), eq(TaskItem.class))).thenReturn(mockTaskQuery);
        when(mockTaskQuery.getResultList()).thenReturn(Collections.singletonList(
                new TaskItem("TSK-DB", "PRJ-DB", "Task DB", "Desc", "student", "reporter", "2026-10-10", "HIGH", "TODO")));

        TypedQuery<Repository> mockRepoQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT r FROM Repository r"), eq(Repository.class))).thenReturn(mockRepoQuery);
        when(mockRepoQuery.getResultList()).thenReturn(Collections.singletonList(
                new Repository("REPO-DB", "PRJ-DB", "repo-db", "Desc", "PRIVATE", "Java", "main", "https://github.com/db.git", "GIT")));

        ReflectionTestUtils.setField(service, "entityManager", mockEm);
        service.initSampleData();

        assertEquals(1, service.getAllProjects().size());
        assertEquals("PRJ-DB", service.getAllProjects().get(0).getId());
        assertEquals(1, service.getSprints("PRJ-DB").size());
        assertEquals(1, service.getTasks("PRJ-DB", null, null).size());
    }

    @Test
    @DisplayName("initSampleData catches DB query exception and seeds sample data")
    @SuppressWarnings("unchecked")
    void testInitSampleData_QueryExceptionFallsBackToSeed() {
        TeamFlowService service = new TeamFlowService();
        EntityManager mockEm = mock(EntityManager.class);
        when(mockEm.createQuery(anyString(), eq(Long.class))).thenThrow(new RuntimeException("DB Connection Timeout"));

        ReflectionTestUtils.setField(service, "entityManager", mockEm);
        service.initSampleData();

        assertFalse(service.getAllProjects().isEmpty());
    }

    @Test
    @DisplayName("initSampleData does not delete existing projects on restart even when PRJ-01 has non-default tasks")
    @SuppressWarnings("unchecked")
    void testInitSampleData_NeverDeletesExistingProjectsOnRestart() {
        TeamFlowService service = new TeamFlowService();
        EntityManager mockEm = mock(EntityManager.class);

        TypedQuery<Long> mockCountQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT count(p) FROM Project p"), eq(Long.class))).thenReturn(mockCountQuery);
        when(mockCountQuery.getSingleResult()).thenReturn(2L);

        Project seedP1 = new Project("PRJ-01", "BGO – Board Games Online", "CLD301", "Cloud", "Desc", "IN_PROGRESS", 50,
                "student", "Leader", "gv@vju.ac.vn", "2026-09-10", "2026-12-20");
        Project googleProj = new Project("PRJ-GG-01", "Google User Project", "GG101", "AI", "Desc", "PLANNING", 0,
                "user@gmail.com", "Google User", null, "2026-10-01", "2026-12-30");
        TypedQuery<Project> mockProjQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT p FROM Project p"), eq(Project.class))).thenReturn(mockProjQuery);
        when(mockProjQuery.getResultList()).thenReturn(Arrays.asList(seedP1, googleProj));

        TypedQuery<ProjectMember> mockMemQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT m FROM ProjectMember m"), eq(ProjectMember.class))).thenReturn(mockMemQuery);
        when(mockMemQuery.getResultList()).thenReturn(Collections.emptyList());

        TypedQuery<Sprint> mockSprintQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT s FROM Sprint s"), eq(Sprint.class))).thenReturn(mockSprintQuery);
        when(mockSprintQuery.getResultList()).thenReturn(Collections.emptyList());

        TypedQuery<TaskItem> mockTaskQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT t FROM TaskItem t"), eq(TaskItem.class))).thenReturn(mockTaskQuery);
        when(mockTaskQuery.getResultList()).thenReturn(Collections.emptyList());

        TypedQuery<Repository> mockRepoQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT r FROM Repository r"), eq(Repository.class))).thenReturn(mockRepoQuery);
        when(mockRepoQuery.getResultList()).thenReturn(Collections.emptyList());

        TypedQuery<ChatMessageItem> mockChatQuery = mock(TypedQuery.class);
        when(mockEm.createQuery(eq("SELECT c FROM ChatMessageItem c ORDER BY c.sentAt ASC"), eq(ChatMessageItem.class)))
                .thenReturn(mockChatQuery);
        when(mockChatQuery.getResultList()).thenReturn(Collections.emptyList());

        ReflectionTestUtils.setField(service, "entityManager", mockEm);
        service.initSampleData();

        verify(mockEm, never()).remove(any());
        assertNotNull(service.getProjectById("PRJ-01"));
        assertNotNull(service.getProjectById("PRJ-GG-01"));
    }

    @Test
    @DisplayName("purgeNonGoogleProjects preserves Google OAuth2 projects while removing JWT-only projects; explicit delete still works")
    void testGoogleProjectProtectionAndExplicitDelete() {
        CustomUserDetailsService userDetailsService = new CustomUserDetailsService();
        userDetailsService.registerUser(
                "jwtuser",
                "encoded_pwd",
                "ROLE_STUDENT",
                "JWT User",
                "SV001",
                "CNTT"
        );
        userDetailsService.registerUser(
                "googleuser@gmail.com",
                CustomUserDetailsService.GOOGLE_OAUTH2_PASSWORD_HASH,
                "ROLE_STUDENT",
                "Google User",
                "GG-12345",
                "Google User"
        );
        ReflectionTestUtils.setField(teamFlowService, "customUserDetailsService", userDetailsService);

        ProjectWrapper jwtWrapper = new ProjectWrapper();
        jwtWrapper.setName("JWT Local Project");
        Project jwtProject = teamFlowService.createProject(jwtWrapper, "jwtuser", "JWT User");

        ProjectWrapper googleWrapper = new ProjectWrapper();
        googleWrapper.setName("Google Persistent Project");
        Project googleProject = teamFlowService.createProject(googleWrapper, "googleuser@gmail.com", "Google User");

        assertFalse(teamFlowService.isGoogleProject(jwtProject.getId()));
        assertTrue(teamFlowService.isGoogleProject(googleProject.getId()));

        int purged = teamFlowService.purgeNonGoogleProjects();
        assertTrue(purged >= 1);
        assertNull(teamFlowService.getProjectById(jwtProject.getId()));
        assertNotNull(teamFlowService.getProjectById(googleProject.getId()));

        // Người dùng tự ấn xóa vẫn xóa được dự án Google bình thường
        assertTrue(teamFlowService.deleteProject(googleProject.getId()));
        assertNull(teamFlowService.getProjectById(googleProject.getId()));
    }

    @Test
    @DisplayName("HTTP requests reject task and project due dates earlier than today while accepting today/future dates")
    void testHttpDueDateNotPastValidation() {
        try {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    "student",
                    "N/A",
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT"))
            );
            auth.setDetails(new WebAuthenticationDetails(new MockHttpServletRequest()));
            SecurityContextHolder.getContext().setAuthentication(auth);

            String yesterday = LocalDate.now().minusDays(1).toString();
            String today = LocalDate.now().toString();
            String nextWeek = LocalDate.now().plusDays(7).toString();

            TaskWrapper pastTask = new TaskWrapper();
            pastTask.setProjectId("PRJ-01");
            pastTask.setTitle("Task past due date");
            pastTask.setAssignedTo("student");
            pastTask.setDueDate(yesterday);
            assertThrows(BusinessException.class, () -> teamFlowService.createTask(pastTask, "student"));

            TaskWrapper validTask = new TaskWrapper();
            validTask.setProjectId("PRJ-01");
            validTask.setTitle("Task valid due date");
            validTask.setAssignedTo("student");
            validTask.setDueDate(today);
            TaskItem created = assertDoesNotThrow(() -> teamFlowService.createTask(validTask, "student"));
            assertEquals(today, created.getDueDate());

            TaskWrapper badUpdate = new TaskWrapper();
            badUpdate.setDueDate(yesterday);
            assertThrows(BusinessException.class, () -> teamFlowService.updateTask(created.getId(), badUpdate));

            TaskWrapper goodUpdate = new TaskWrapper();
            goodUpdate.setDueDate(nextWeek);
            TaskItem updated = assertDoesNotThrow(() -> teamFlowService.updateTask(created.getId(), goodUpdate));
            assertEquals(nextWeek, updated.getDueDate());

            ProjectWrapper pastProject = new ProjectWrapper();
            pastProject.setName("Past Project");
            pastProject.setDueDate(yesterday);
            assertThrows(BusinessException.class, () -> teamFlowService.createProject(pastProject, "student", "Student"));

            ProjectWrapper validProject = new ProjectWrapper();
            validProject.setName("Future Project");
            validProject.setDueDate(nextWeek);
            Project createdProj = assertDoesNotThrow(() -> teamFlowService.createProject(validProject, "student", "Student"));
            assertEquals(nextWeek, createdProj.getDueDate());

            ProjectWrapper badProjUpdate = new ProjectWrapper();
            badProjUpdate.setDueDate(yesterday);
            assertThrows(BusinessException.class, () -> teamFlowService.updateProject(createdProj.getId(), badProjUpdate));
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
