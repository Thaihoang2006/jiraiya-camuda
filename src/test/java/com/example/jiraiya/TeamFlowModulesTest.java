package com.example.jiraiya;

import com.example.jiraiya.config.JwtTokenProvider;
import com.example.jiraiya.rest.*;
import com.example.jiraiya.entity.*;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.CustomUserDetailsService;
import com.example.jiraiya.service.ProjectSecurityService;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.test.context.support.WithMockUser;

import java.util.Collections;
import java.util.Date;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Kiểm thử toàn diện cho các module TeamFlow:
 * - Xác thực JWT & Bảo mật (AuthRest, JwtTokenProvider, CustomUserDetailsService)
 * - Phân quyền nhóm (ProjectSecurityService, Leader vs Member)
 * - Quản lý Dự án & Thành viên (ProjectRest, TeamFlowService)
 * - Quản lý Nhiệm vụ & Checklist (TaskRest)
 * - Quản lý Lịch & Deadlines (EventRest)
 * - Trao đổi Nhóm (ChatRest)
 */
@SpringBootTest
public class TeamFlowModulesTest {

    @Autowired
    private AuthRest authController;

    @Autowired
    private ProjectRest projectController;

    @Autowired
    private TaskRest taskController;

    @Autowired
    private EventRest eventController;

    @Autowired
    private ChatRest chatController;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private ProjectSecurityService projectSecurityService;

    @Autowired
    private TeamFlowService teamFlowService;

    @BeforeEach
    void setUp() {
        teamFlowService.initSampleData();
    }

    // ==========================================
    // 1. JWT & AUTHENTICATION TESTS
    // ==========================================

    @Test
    void testJwtTokenProvider() {
        String token = jwtTokenProvider.generateToken("student", "ROLE_STUDENT", "Nguyễn Minh Anh", "SV20260001");
        assertNotNull(token);
        assertTrue(jwtTokenProvider.validateToken(token));
        assertEquals("student", jwtTokenProvider.getUsernameFromToken(token));
        assertEquals("ROLE_STUDENT", jwtTokenProvider.getRoleFromToken(token));

        assertFalse(jwtTokenProvider.validateToken("invalid.token.string"));
        assertFalse(jwtTokenProvider.validateToken(""));
        assertFalse(jwtTokenProvider.validateToken(null));
    }

    @Test
    void testLogin_Success() {
        AuthRequest request = new AuthRequest("student", "student123");
        ResponseEntity<AuthResponse> response = authController.login(request);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("student", response.getBody().getUsername());
        assertEquals("ROLE_STUDENT", response.getBody().getRole());
        assertNotNull(response.getBody().getToken());
    }

    @Test
    void testLogin_Failure_WrongPassword() {
        AuthRequest request = new AuthRequest("student", "wrongpass");
        assertThrows(ValidationException.class, () -> authController.login(request));
    }

    @Test
    void testLogin_Failure_UserNotFound() {
        AuthRequest request = new AuthRequest("nonexistent_user", "password");
        assertThrows(ValidationException.class, () -> authController.login(request));
    }

    @Test
    void testRegister_Success() {
        String uniqueUser = "testuser_" + System.currentTimeMillis();
        RegisterRequest req = new RegisterRequest(uniqueUser, "pass123456", "STUDENT", "Nguyễn Văn Test", "SV9999", "CNTT");
        ResponseEntity<AuthResponse> response = authController.register(req);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(uniqueUser, response.getBody().getUsername());
        assertEquals("ROLE_STUDENT", response.getBody().getRole());
        assertNotNull(response.getBody().getToken());
    }

    @Test
    void testRegister_DuplicateUser_ThrowsException() {
        RegisterRequest req = new RegisterRequest("student", "pass123", "STUDENT", "Trùng Tên", "SV000", "CNTT");
        assertThrows(ValidationException.class, () -> authController.register(req));
    }

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testGetCurrentUser_Success() {
        ResponseEntity<AuthResponse> response = authController.getCurrentUser();
        assertNotNull(response);
        assertEquals("student", response.getBody().getUsername());
    }

    @Test
    void testGetCurrentUser_Unauthenticated() {
        SecurityContextHolder.clearContext();
        assertThrows(ValidationException.class, () -> authController.getCurrentUser());
    }

    // ==========================================
    // 2. PROJECT & GROUP RBAC TESTS
    // ==========================================

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testGetMyProjects_AsStudent() {
        ResponseEntity<List<Project>> res = projectController.getMyProjects();
        assertNotNull(res);
        assertNotNull(res.getBody());
        assertFalse(res.getBody().isEmpty());
    }

    @Test
    @WithMockUser(username = "lecturer", roles = {"LECTURER"})
    void testGetMyProjects_AsLecturer() {
        ResponseEntity<List<Project>> res = projectController.getMyProjects();
        assertNotNull(res);
        assertNotNull(res.getBody());
        assertFalse(res.getBody().isEmpty());
    }

    @Test
    void testGetProjectById_Success() {
        ResponseEntity<Project> res = projectController.getProjectById("PRJ-01");
        assertNotNull(res.getBody());
        assertEquals("PRJ-01", res.getBody().getId());
    }

    @Test
    void testGetProjectById_NotFound() {
        assertThrows(BusinessException.class, () -> projectController.getProjectById("PRJ-NON-EXISTENT"));
    }

    @Test
    @WithMockUser(username = "new_leader", roles = {"STUDENT"})
    void testCreateAndUpdateAndDeleteProject() {
        ProjectWrapper wrapper = new ProjectWrapper("Dự án Trí tuệ Nhân tạo", "INT3500", "AI & Data Science", "Nghiên cứu LLM");
        ResponseEntity<Project> created = projectController.createProject(wrapper);

        assertNotNull(created.getBody());
        String prjId = created.getBody().getId();
        assertEquals("new_leader", created.getBody().getLeaderUsername());

        // Cập nhật dự án
        ProjectWrapper updateWrap = new ProjectWrapper();
        updateWrap.setName("Dự án Trí tuệ Nhân tạo - Cập nhật");
        updateWrap.setProgress(80);
        ResponseEntity<Project> updated = projectController.updateProject(prjId, updateWrap);
        assertEquals("Dự án Trí tuệ Nhân tạo - Cập nhật", updated.getBody().getName());
        assertEquals(80, updated.getBody().getProgress());

        // Xóa dự án
        ResponseEntity<String> delRes = projectController.deleteProject(prjId);
        assertNotNull(delRes);
        assertTrue(delRes.getBody().contains("thành công"));
    }

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testProjectMembersAndRoleTransfer() {
        ResponseEntity<List<ProjectMember>> members = projectController.getProjectMembers("PRJ-01");
        assertNotNull(members.getBody());
        assertFalse(members.getBody().isEmpty());

        // Thêm thành viên
        String newMemberUser = "member_" + System.currentTimeMillis();
        MemberWrapper memberWrap = new MemberWrapper(newMemberUser, "Thành viên Mới", "SV888", "MEMBER");
        ResponseEntity<ProjectMember> added = projectController.addMember("PRJ-01", memberWrap);
        assertNotNull(added.getBody());
        assertEquals(newMemberUser, added.getBody().getUsername());

        // Đổi vai trò thành viên
        ResponseEntity<ProjectMember> roleUpdated = projectController.updateMemberRole("PRJ-01", added.getBody().getId(), "LEADER");
        assertEquals("LEADER", roleUpdated.getBody().getRoleInGroup());

        // Xóa thành viên
        ResponseEntity<String> delMemberRes = projectController.removeMember("PRJ-01", added.getBody().getId());
        assertTrue(delMemberRes.getBody().contains("thành công"));
    }

    @Test
    void testProjectSecurityServiceChecks() {
        UsernamePasswordAuthenticationToken studentAuth = new UsernamePasswordAuthenticationToken(
                "student", "student123", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        UsernamePasswordAuthenticationToken adminAuth = new UsernamePasswordAuthenticationToken(
                "admin", "admin123", Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN")));
        UsernamePasswordAuthenticationToken otherAuth = new UsernamePasswordAuthenticationToken(
                "stranger", "123", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));

        assertTrue(projectSecurityService.isLeader("PRJ-01", studentAuth));
        assertTrue(projectSecurityService.isLeader("PRJ-01", adminAuth));
        assertFalse(projectSecurityService.isLeader("PRJ-01", otherAuth));

        assertTrue(projectSecurityService.isMember("PRJ-01", studentAuth));
        assertTrue(projectSecurityService.isMember("PRJ-01", adminAuth));
        assertFalse(projectSecurityService.isMember("PRJ-01", otherAuth));

        assertTrue(projectSecurityService.canEditTask("TSK-101", studentAuth));
        assertTrue(projectSecurityService.canEditTask("TSK-101", adminAuth));
    }

    // ==========================================
    // 3. TASK & CHECKLIST TESTS
    // ==========================================

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testTaskCrud() {
        // Lấy danh sách task
        ResponseEntity<List<TaskItem>> tasks = taskController.getTasks("PRJ-01", null, null);
        assertNotNull(tasks.getBody());
        assertFalse(tasks.getBody().isEmpty());

        // Lấy task theo id
        ResponseEntity<TaskItem> taskRes = taskController.getTaskById("TSK-101");
        assertNotNull(taskRes.getBody());
        assertEquals("TSK-101", taskRes.getBody().getId());

        // Tạo task mới
        TaskWrapper createWrap = new TaskWrapper("PRJ-01", "Task test unit", "student", "2026-11-10", "HIGH");
        ResponseEntity<TaskItem> created = taskController.createTask(createWrap);
        assertNotNull(created.getBody());
        String taskId = created.getBody().getId();

        // Không cho phép nhảy cóc từ TODO sang DONE
        assertThrows(BusinessException.class, () -> taskController.updateTaskStatus(taskId, "DONE"));

        // Cập nhật trạng thái task theo từng bước: TODO -> DOING -> IN_REVIEW -> TESTING -> DONE
        ResponseEntity<TaskItem> statusUpdated = taskController.updateTaskStatus(taskId, "DOING");
        assertEquals("DOING", statusUpdated.getBody().getStatus());
        taskController.updateTaskStatus(taskId, "IN_REVIEW");
        taskController.updateTaskStatus(taskId, "TESTING");

        // Cập nhật chi tiết task (TESTING -> DONE)
        TaskWrapper updateWrap = new TaskWrapper();
        updateWrap.setTitle("Task test unit đã sửa");
        updateWrap.setStatus("DONE");
        ResponseEntity<TaskItem> detailUpdated = taskController.updateTask(taskId, updateWrap);
        assertEquals("Task test unit đã sửa", detailUpdated.getBody().getTitle());
        assertEquals("DONE", detailUpdated.getBody().getStatus());

        // Xóa task
        ResponseEntity<String> delTaskRes = taskController.deleteTask(taskId);
        assertTrue(delTaskRes.getBody().contains("thành công"));
    }

    @Test
    void testGetTaskById_NotFound() {
        assertThrows(BusinessException.class, () -> taskController.getTaskById("TSK-NON-EXIST"));
    }

    // ==========================================
    // 4. EVENT & CHAT TESTS
    // ==========================================

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testEventCrud() {
        ResponseEntity<List<ProjectEvent>> events = eventController.getEvents("PRJ-01");
        assertNotNull(events.getBody());
        assertFalse(events.getBody().isEmpty());

        EventWrapper wrap = new EventWrapper("PRJ-01", "Họp đột xuất", "2026-10-31", "MEETING", "Online");
        ResponseEntity<ProjectEvent> created = eventController.createEvent(wrap);
        assertNotNull(created.getBody());

        ResponseEntity<String> delRes = eventController.deleteEvent(created.getBody().getId());
        assertTrue(delRes.getBody().contains("thành công"));
    }

    @Test
    @WithMockUser(username = "student", roles = {"STUDENT"})
    void testChatMessages() {
        ResponseEntity<List<ChatMessageItem>> msgs = chatController.getMessages("PRJ-01");
        assertNotNull(msgs.getBody());

        ChatMessageWrapper wrap = new ChatMessageWrapper("PRJ-01", "Xin chào cả nhóm!");
        ResponseEntity<ChatMessageItem> sent = chatController.sendMessage("PRJ-01", wrap);
        assertNotNull(sent.getBody());
        assertEquals("Xin chào cả nhóm!", sent.getBody().getContent());
    }

    // ==========================================
    // 5. ENTITY & DTO POJO COVERAGE
    // ==========================================

    @Test
    void testPojoGettersAndSetters() {
        Project p = new Project();
        p.setId("P1");
        p.setName("Name");
        p.setCode("C1");
        p.setCourseName("Course");
        p.setDescription("Desc");
        p.setStatus("ACTIVE");
        p.setProgress(50);
        p.setLeaderUsername("u");
        p.setLeaderName("n");
        p.setLecturerEmail("e");
        p.setStartDate("s");
        p.setDueDate("d");
        Date now = new Date();
        p.setCreatedAt(now);

        assertEquals("P1", p.getId());
        assertEquals("Name", p.getName());
        assertEquals("C1", p.getCode());
        assertEquals("Course", p.getCourseName());
        assertEquals("Desc", p.getDescription());
        assertEquals("ACTIVE", p.getStatus());
        assertEquals(50, p.getProgress());
        assertEquals("u", p.getLeaderUsername());
        assertEquals("n", p.getLeaderName());
        assertEquals("e", p.getLecturerEmail());
        assertEquals("s", p.getStartDate());
        assertEquals("d", p.getDueDate());
        assertEquals(now, p.getCreatedAt());

        ProjectMember pm = new ProjectMember();
        pm.setId("M1");
        pm.setProjectId("P1");
        pm.setUsername("U1");
        pm.setFullName("FN");
        pm.setStudentId("S1");
        pm.setRoleInGroup("LEADER");
        pm.setJoinedAt(now);

        assertEquals("M1", pm.getId());
        assertEquals("P1", pm.getProjectId());
        assertEquals("U1", pm.getUsername());
        assertEquals("FN", pm.getFullName());
        assertEquals("S1", pm.getStudentId());
        assertEquals("LEADER", pm.getRoleInGroup());
        assertEquals(now, pm.getJoinedAt());

        TaskItem ti = new TaskItem();
        ti.setId("T1");
        ti.setProjectId("P1");
        ti.setTitle("Title");
        ti.setDescription("Desc");
        ti.setAssignedTo("To");
        ti.setAssignedBy("By");
        ti.setDueDate("Due");
        ti.setPriority("HIGH");
        ti.setStatus("TODO");
        ti.setChecklistJson("{}");
        ti.setCommentsCount(3);
        ti.setCreatedAt(now);

        assertEquals("T1", ti.getId());
        assertEquals("P1", ti.getProjectId());
        assertEquals("Title", ti.getTitle());
        assertEquals("Desc", ti.getDescription());
        assertEquals("To", ti.getAssignedTo());
        assertEquals("By", ti.getAssignedBy());
        assertEquals("Due", ti.getDueDate());
        assertEquals("HIGH", ti.getPriority());
        assertEquals("TODO", ti.getStatus());
        assertEquals("{}", ti.getChecklistJson());
        assertEquals(3, ti.getCommentsCount());
        assertEquals(now, ti.getCreatedAt());

        ProjectEvent pe = new ProjectEvent();
        pe.setId("E1");
        pe.setProjectId("P1");
        pe.setTitle("Title");
        pe.setEventDate("Date");
        pe.setEventType("CLASS");
        pe.setLocation("Loc");
        pe.setCreatedAt(now);

        assertEquals("E1", pe.getId());
        assertEquals("P1", pe.getProjectId());
        assertEquals("Title", pe.getTitle());
        assertEquals("Date", pe.getEventDate());
        assertEquals("CLASS", pe.getEventType());
        assertEquals("Loc", pe.getLocation());
        assertEquals(now, pe.getCreatedAt());

        ChatMessageItem cmi = new ChatMessageItem();
        cmi.setId("C1");
        cmi.setProjectId("P1");
        cmi.setSenderUsername("SU");
        cmi.setSenderName("SN");
        cmi.setSenderRole("SR");
        cmi.setContent("Cont");
        cmi.setSentAt(now);

        assertEquals("C1", cmi.getId());
        assertEquals("P1", cmi.getProjectId());
        assertEquals("SU", cmi.getSenderUsername());
        assertEquals("SN", cmi.getSenderName());
        assertEquals("SR", cmi.getSenderRole());
        assertEquals("Cont", cmi.getContent());
        assertEquals(now, cmi.getSentAt());

        AuthResponse ar = new AuthResponse();
        ar.setToken("tok");
        ar.setTokenType("Bearer");
        ar.setUsername("un");
        ar.setRole("ro");
        ar.setFullName("fn");
        ar.setStudentId("si");
        ar.setDepartment("dep");

        assertEquals("tok", ar.getToken());
        assertEquals("Bearer", ar.getTokenType());
        assertEquals("un", ar.getUsername());
        assertEquals("ro", ar.getRole());
        assertEquals("fn", ar.getFullName());
        assertEquals("si", ar.getStudentId());
        assertEquals("dep", ar.getDepartment());
    }

    // ==========================================
    // 6. EDGE CASES & ERROR BRANCHES COVERAGE
    // ==========================================

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    void testEdgeCasesAndErrorBranches() {
        // UserDetailsService error branch
        assertThrows(org.springframework.security.core.userdetails.UsernameNotFoundException.class,
                () -> userDetailsService.loadUserByUsername("non_existent_username_12345"));
        assertTrue(userDetailsService.userExists("student"));
        assertFalse(userDetailsService.userExists("unknown_user_9999"));
        assertFalse(userDetailsService.userExists(null));
        assertNull(userDetailsService.findUserInfo(null));

        // TeamFlowService null / edge cases
        assertThrows(BusinessException.class, () -> teamFlowService.createProject(new ProjectWrapper("", "CODE", "Course", "Desc"), "u", "fn"));
        assertThrows(BusinessException.class, () -> teamFlowService.createProject(null, "u", "fn"));
        assertThrows(BusinessException.class, () -> teamFlowService.updateProject("NON_EXIST", new ProjectWrapper()));
        assertFalse(teamFlowService.deleteProject("NON_EXIST"));

        assertThrows(BusinessException.class, () -> teamFlowService.addMember("PRJ-01", null));
        assertThrows(BusinessException.class, () -> teamFlowService.addMember("PRJ-01", new MemberWrapper(null, null, null, null)));
        assertThrows(BusinessException.class, () -> teamFlowService.addMember("PRJ-01", new MemberWrapper("student", "NA", "SV", "MEMBER")));
        assertThrows(BusinessException.class, () -> teamFlowService.updateMemberRole("NON_EXIST_PRJ", "MBR-1", "LEADER"));
        assertThrows(BusinessException.class, () -> teamFlowService.updateMemberRole("PRJ-01", "NON_EXIST_MBR", "LEADER"));
        assertFalse(teamFlowService.removeMember("NON_EXIST_PRJ", "MBR-1"));

        assertThrows(BusinessException.class, () -> teamFlowService.createTask(new TaskWrapper("PRJ-01", "", "s", "2026-11", "LOW"), "u"));
        assertThrows(BusinessException.class, () -> teamFlowService.createTask(null, "u"));
        assertThrows(BusinessException.class, () -> teamFlowService.updateTask("NON_EXIST", new TaskWrapper()));
        assertThrows(BusinessException.class, () -> teamFlowService.updateTaskStatus("NON_EXIST", "DONE"));

        assertThrows(BusinessException.class, () -> teamFlowService.createEvent(new EventWrapper("PRJ-01", null, "2026-11", "MEETING", "loc")));
        assertThrows(BusinessException.class, () -> teamFlowService.createEvent(null));
        assertFalse(teamFlowService.deleteEvent("NON_EXIST"));

        assertThrows(BusinessException.class, () -> teamFlowService.sendChatMessage(new ChatMessageWrapper("PRJ-01", ""), "u", "fn", "r"));
        assertThrows(BusinessException.class, () -> teamFlowService.sendChatMessage(null, "u", "fn", "r"));

        assertTrue(teamFlowService.getProjectsForUser(null, "STUDENT").isEmpty());
        assertFalse(teamFlowService.getProjectsForUser("student", "ROLE_STUDENT").isEmpty());

        // Controller error cases
        assertThrows(BusinessException.class, () -> projectController.deleteProject("NON_EXIST_PRJ"));
        assertThrows(BusinessException.class, () -> projectController.removeMember("PRJ-01", "NON_EXIST_MBR"));
        assertThrows(BusinessException.class, () -> taskController.deleteTask("NON_EXIST_TASK"));
        assertThrows(BusinessException.class, () -> eventController.deleteEvent("NON_EXIST_EVT"));
    }
}
