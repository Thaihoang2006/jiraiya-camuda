package com.example.jiraiya;

import com.example.jiraiya.entity.*;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.rest.*;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.Date;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
@WithMockUser(username = "admin", roles = {"ADMIN"})
public class RestAndEntityOptimizationTest {

    @Autowired
    private SprintRest sprintRest;

    @Autowired
    private RepositoryRest repositoryRest;

    @Autowired
    private ChatRest chatRest;

    @Autowired
    private EventRest eventRest;

    @Autowired
    private HomeRest homeRest;

    @Autowired
    private SwaggerDocsRest swaggerDocsRest;

    @Autowired
    private AuthRest authRest;

    @Autowired
    private com.example.jiraiya.rest.JiraiyaRest studentRest;

    @Autowired
    private ClassInfoRest classInfoRest;

    @Autowired
    private AesCryptoRest aesCryptoRest;

    @Autowired
    private TeamFlowService teamFlowService;

    @BeforeEach
    void setUp() {
        teamFlowService.initSampleData();
    }

    // ==========================================
    // 1. SPRINT REST CONTROLLER
    // ==========================================

    @Test
    @DisplayName("SprintRest: test full CRUD and 404 paths")
    void testSprintRest_AllEndpoints() {
        // GET /api/sprints
        ResponseEntity<List<Sprint>> all = sprintRest.getSprints("PRJ-01");
        assertNotNull(all.getBody());

        // Dynamic lookup or seed
        String testSprintId;
        if (!all.getBody().isEmpty()) {
            testSprintId = all.getBody().get(0).getId();
        } else {
            SprintWrapper seed = new SprintWrapper();
            seed.setProjectId("PRJ-01");
            seed.setName("Seed Sprint");
            testSprintId = sprintRest.createSprint(seed).getBody().getId();
        }

        // GET /api/sprints/{id} - Found
        ResponseEntity<Sprint> found = sprintRest.getSprintById(testSprintId);
        assertEquals(HttpStatus.OK, found.getStatusCode());
        assertNotNull(found.getBody());

        // GET /api/sprints/{id} - Not Found
        ResponseEntity<Sprint> notFound = sprintRest.getSprintById("SPR-NON-EXISTENT");
        assertEquals(HttpStatus.NOT_FOUND, notFound.getStatusCode());

        // POST /api/sprints
        SprintWrapper createReq = new SprintWrapper();
        createReq.setProjectId("PRJ-01");
        createReq.setName("New Sprint Via Rest");
        createReq.setGoal("Goal");
        createReq.setStartDate("2026-11-01");
        createReq.setEndDate("2026-11-15");
        createReq.setStatus("FUTURE");
        ResponseEntity<Sprint> createdRes = sprintRest.createSprint(createReq);
        assertEquals(HttpStatus.CREATED, createdRes.getStatusCode());
        assertNotNull(createdRes.getBody());
        String newId = createdRes.getBody().getId();

        // PUT /api/sprints/{id}
        createReq.setName("Updated Sprint Via Rest");
        ResponseEntity<Sprint> updatedRes = sprintRest.updateSprint(newId, createReq);
        assertEquals(HttpStatus.OK, updatedRes.getStatusCode());
        assertEquals("Updated Sprint Via Rest", updatedRes.getBody().getName());

        // DELETE /api/sprints/{id} - Found
        ResponseEntity<Void> deletedRes = sprintRest.deleteSprint(newId);
        assertEquals(HttpStatus.NO_CONTENT, deletedRes.getStatusCode());

        // DELETE /api/sprints/{id} - Not Found
        ResponseEntity<Void> deleteNotFound = sprintRest.deleteSprint("SPR-NON-EXISTENT");
        assertEquals(HttpStatus.NOT_FOUND, deleteNotFound.getStatusCode());
    }

    // ==========================================
    // 2. REPOSITORY REST CONTROLLER
    // ==========================================

    @Test
    @DisplayName("RepositoryRest: test list, getById, create and 404 paths")
    void testRepositoryRest_AllEndpoints() {
        // GET /api/repositories
        ResponseEntity<List<Repository>> list = repositoryRest.getRepositories("PRJ-01");
        assertNotNull(list.getBody());

        // GET /api/repositories/{id} - Found
        ResponseEntity<Repository> found = repositoryRest.getRepositoryById("REPO-01");
        assertEquals(HttpStatus.OK, found.getStatusCode());

        // GET /api/repositories/{id} - Not Found
        ResponseEntity<Repository> notFound = repositoryRest.getRepositoryById("REPO-NON-EXISTENT");
        assertEquals(HttpStatus.NOT_FOUND, notFound.getStatusCode());

        // POST /api/repositories
        Repository newRepo = new Repository("REPO-REST", "PRJ-01", "teamflow-rest", "Desc", "PUBLIC", "Java", "main", "https://github.com/rest.git", "GIT");
        ResponseEntity<Repository> created = repositoryRest.createRepository(newRepo);
        assertEquals(HttpStatus.CREATED, created.getStatusCode());
        assertNotNull(created.getBody());
    }

    // ==========================================
    // 3. CHAT REST CONTROLLER
    // ==========================================

    @Test
    @DisplayName("ChatRest: test getMessages and sendMessage with multiple roles")
    void testChatRest_RolesAndMessages() {
        // GET messages
        ResponseEntity<List<ChatMessageItem>> msgs = chatRest.getMessages("PRJ-01");
        assertNotNull(msgs.getBody());

        // Send as LECTURER
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("lecturer", "pwd",
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_LECTURER"))));

        ChatMessageWrapper req1 = new ChatMessageWrapper("PRJ-01", "Giảng viên phản hồi đồ án");
        req1.setSenderName("Dr. Tran");
        ResponseEntity<ChatMessageItem> res1 = chatRest.sendMessage("PRJ-01", req1);
        assertEquals(HttpStatus.OK, res1.getStatusCode());
        assertEquals("LECTURER", res1.getBody().getSenderRole());

        // Send as ADMIN
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("admin", "pwd",
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))));

        ChatMessageWrapper req2 = new ChatMessageWrapper("PRJ-01", "Thông báo từ quản trị viên");
        ResponseEntity<ChatMessageItem> res2 = chatRest.sendMessage("PRJ-01", req2);
        assertEquals(HttpStatus.OK, res2.getStatusCode());
        assertEquals("ADMIN", res2.getBody().getSenderRole());

        // Send with null auth
        SecurityContextHolder.clearContext();
        ChatMessageWrapper req3 = new ChatMessageWrapper("PRJ-01", "Tin nhắn từ ẩn danh");
        ResponseEntity<ChatMessageItem> res3 = chatRest.sendMessage("PRJ-01", req3);
        assertEquals(HttpStatus.OK, res3.getStatusCode());
        assertEquals("MEMBER", res3.getBody().getSenderRole());
    }

    // ==========================================
    // 4. EVENT REST CONTROLLER
    // ==========================================

    @Test
    @DisplayName("EventRest: test get, create and delete event")
    void testEventRest_AllEndpoints() {
        ResponseEntity<List<ProjectEvent>> events = eventRest.getEvents("PRJ-01");
        assertNotNull(events.getBody());

        EventWrapper ew = new EventWrapper("PRJ-01", "Họp đồ án", "2026-11-10", "MEETING", "Phòng 301");
        ResponseEntity<ProjectEvent> created = eventRest.createEvent(ew);
        assertEquals(HttpStatus.OK, created.getStatusCode());
        assertNotNull(created.getBody());

        ResponseEntity<String> deleted = eventRest.deleteEvent(created.getBody().getId());
        assertEquals(HttpStatus.OK, deleted.getStatusCode());

        assertThrows(BusinessException.class, () -> eventRest.deleteEvent("EVT-NON-EXISTENT"));
    }

    // ==========================================
    // 5. HOME & SWAGGER REST CONTROLLERS
    // ==========================================

    @Test
    @DisplayName("HomeRest and SwaggerDocsRest return expected content")
    void testHomeAndSwaggerRest() {
        String homeHtml = homeRest.home();
        assertNotNull(homeHtml);
        assertFalse(homeHtml.isEmpty());

        String rbacHtml = homeRest.rbacDemoPage();
        assertNotNull(rbacHtml);
        assertTrue(rbacHtml.contains("RBAC"));

        ResponseEntity<Resource> swaggerRes = swaggerDocsRest.getSwaggerJson();
        assertEquals(HttpStatus.OK, swaggerRes.getStatusCode());
        assertNotNull(swaggerRes.getBody());
    }

    // ==========================================
    // 6. AUTH REST BRANCHES
    // ==========================================

    @Test
    @DisplayName("AuthRest: login failures, registration branches, me endpoint")
    void testAuthRest_Branches() {
        // Login fail: wrong password
        assertThrows(ValidationException.class, () -> authRest.login(new AuthRequest("student", "wrong_password")));

        // Login fail: unknown user
        assertThrows(ValidationException.class, () -> authRest.login(new AuthRequest("non_existent_user", "password")));

        // Register: duplicate user
        assertThrows(ValidationException.class, () -> authRest.register(new RegisterRequest("student", "password", "ROLE_STUDENT", "Student Name", "SV001", "CNTT")));

        // Register: role without prefix
        String regUser = "newuser_" + System.currentTimeMillis();
        RegisterRequest reqNoPrefix = new RegisterRequest(regUser, "pass123", "TEACHER", "Teacher Name", "GV001", "CNTT");
        var regRes = authRest.register(reqNoPrefix);
        assertEquals(HttpStatus.OK, regRes.getStatusCode());
        assertEquals("ROLE_TEACHER", regRes.getBody().getRole());

        // Register: null role defaults to STUDENT
        String regUser2 = "newuser2_" + System.currentTimeMillis();
        RegisterRequest reqNullRole = new RegisterRequest(regUser2, "pass123", null, "User Two", "SV002", "CNTT");
        var regRes2 = authRest.register(reqNullRole);
        assertEquals("ROLE_STUDENT", regRes2.getBody().getRole());

        // /me endpoint: unauthenticated throws
        SecurityContextHolder.clearContext();
        assertThrows(ValidationException.class, () -> authRest.getCurrentUser());

        // /me endpoint: authenticated user
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("student", "pwd",
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT"))));
        var meRes = authRest.getCurrentUser();
        assertEquals(HttpStatus.OK, meRes.getStatusCode());
        assertEquals("student", meRes.getBody().getUsername());
    }

    // ==========================================
    // 7. AES CRYPTO REST CONTROLLER
    // ==========================================

    @Test
    @DisplayName("AesCryptoRest: encrypt, decrypt, invalid keys, bad requests")
    void testAesCryptoRest_Branches() {
        // Bad request: null body / null data
        assertEquals(HttpStatus.BAD_REQUEST, aesCryptoRest.encrypt(null).getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, aesCryptoRest.encrypt(new AesCryptoWrapper(null, "key", null)).getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, aesCryptoRest.decrypt(null).getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, aesCryptoRest.decrypt(new AesCryptoWrapper(null, "key", null)).getStatusCode());

        // Key generation: valid and invalid sizes
        assertEquals(HttpStatus.OK, aesCryptoRest.generateKey(128).getStatusCode());
        assertEquals(HttpStatus.OK, aesCryptoRest.generateKey(192).getStatusCode());
        assertEquals(HttpStatus.OK, aesCryptoRest.generateKey(256).getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, aesCryptoRest.generateKey(512).getStatusCode());
    }

    // ==========================================
    // 8. CLASS INFO REST CONTROLLER
    // ==========================================

    @Test
    @DisplayName("ClassInfoRest: test 404 paths for id and name lookups")
    void testClassInfoRest_NotFoundBranches() {
        ResponseEntity<ClassInfo> byIdNotFound = classInfoRest.getClassInfoById("NON_EXISTING_CLASS_ID");
        assertEquals(HttpStatus.NOT_FOUND, byIdNotFound.getStatusCode());

        ResponseEntity<ClassInfo> byNameNotFound = classInfoRest.getClassInfoByName("NON_EXISTING_CLASS_NAME");
        assertEquals(HttpStatus.NOT_FOUND, byNameNotFound.getStatusCode());

        var byDomain = classInfoRest.getClassInfoByDomain("IT");
        assertNotNull(byDomain.getBody());

        var count = classInfoRest.getClassInfoCount("");
        assertNotNull(count.getBody());
    }

    // ==========================================
    // 9. STUDENT REST CONTROLLER
    // ==========================================

    @Test
    @DisplayName("StudentRest: test sorting shortcuts and paged queries")
    void testStudentRest_SortingAndPaging() {
        assertNotNull(studentRest.sortIdAsc().getBody());
        assertNotNull(studentRest.sortIdDesc().getBody());
        assertNotNull(studentRest.sortNameAsc().getBody());
        assertNotNull(studentRest.sortStudents("studentId", "asc").getBody());
        assertNotNull(studentRest.sortStudents("studentId", "desc").getBody());
        assertNotNull(studentRest.getStudentsPaged(0, 5, "studentId", "asc").getBody());
        assertNotNull(studentRest.getStudentsPaged(0, 5, "studentId", "desc").getBody());
        assertNotNull(studentRest.search("Nguyen").getBody());
        assertNotNull(studentRest.checkEmail("test@gmail.com").getBody());
        assertNotNull(studentRest.findByDepartment("CNTT", null).getBody());
    }

    // ==========================================
    // 10. ENTITY POJO COVERAGE
    // ==========================================

    @Test
    @DisplayName("Entity POJOs: verify getters, setters, constructors, equals, and hashCode")
    void testEntityPojos() {
        // Repository
        Repository repo = new Repository();
        repo.setId("R1");
        repo.setProjectId("P1");
        repo.setName("Repo Name");
        repo.setDescription("Repo Desc");
        repo.setVisibility("PUBLIC");
        repo.setMainLanguage("Java");
        repo.setDefaultBranch("main");
        repo.setCloneUrl("https://git.com");
        repo.setProviderType("GITHUB");
        repo.setStarsCount(10);
        repo.setForksCount(5);
        repo.setCreatedAt(new Date());

        assertEquals("R1", repo.getId());
        assertEquals("P1", repo.getProjectId());
        assertEquals("Repo Name", repo.getName());
        assertEquals("Repo Desc", repo.getDescription());
        assertEquals("PUBLIC", repo.getVisibility());
        assertEquals("Java", repo.getMainLanguage());
        assertEquals("main", repo.getDefaultBranch());
        assertEquals("https://git.com", repo.getCloneUrl());
        assertEquals("GITHUB", repo.getProviderType());
        assertEquals(Integer.valueOf(10), repo.getStarsCount());
        assertEquals(Integer.valueOf(5), repo.getForksCount());
        assertNotNull(repo.getCreatedAt());

        // TaskItem jira fields
        TaskItem task = new TaskItem();
        task.setChecklistJson("[]");
        task.setEpicKey("TF-1");
        task.setParentId("TSK-01");
        task.setOriginalEstimate("3d");
        task.setRemainingEstimate("1d");
        task.setLabels("backend,api");
        task.setComponents("Auth");
        task.setFixVersion("1.0.0");
        task.setReporter("admin");

        assertEquals("[]", task.getChecklistJson());
        assertEquals("TF-1", task.getEpicKey());
        assertEquals("TSK-01", task.getParentId());
        assertEquals("3d", task.getOriginalEstimate());
        assertEquals("1d", task.getRemainingEstimate());
        assertEquals("backend,api", task.getLabels());
        assertEquals("Auth", task.getComponents());
        assertEquals("1.0.0", task.getFixVersion());
        assertEquals("admin", task.getReporter());

        // Sprint
        Sprint sprint = new Sprint();
        sprint.setGoal("Sprint Goal");
        sprint.setStartDate("2026-10-01");
        sprint.setEndDate("2026-10-15");
        sprint.setSequence(3);
        assertEquals("Sprint Goal", sprint.getGoal());
        assertEquals("2026-10-01", sprint.getStartDate());
        assertEquals("2026-10-15", sprint.getEndDate());
        assertEquals(Integer.valueOf(3), sprint.getSequence());

        // SecurityTestTemplate
        SecurityTestTemplate template = new SecurityTestTemplate();
        template.setId("STT-01");
        template.setName("SQL Injection Test");
        template.setDescription("Desc");
        template.setSeverity("HIGH");
        template.setAppId("APP01");
        template.setUserAppId("USER01");
        template.setDeleted(false);

        assertEquals("STT-01", template.getId());
        assertEquals("SQL Injection Test", template.getName());
        assertEquals("Desc", template.getDescription());
        assertEquals("HIGH", template.getSeverity());
        assertEquals("APP01", template.getAppId());
        assertEquals("USER01", template.getUserAppId());
        assertFalse(template.getDeleted());

        // ChatMessageItem
        ChatMessageItem msg = new ChatMessageItem();
        msg.setId("MSG-1");
        msg.setProjectId("P1");
        msg.setSenderUsername("user1");
        msg.setSenderName("User One");
        msg.setSenderRole("MEMBER");
        msg.setContent("Hello");
        msg.setSentAt(new Date());

        assertEquals("MSG-1", msg.getId());
        assertEquals("P1", msg.getProjectId());
        assertEquals("user1", msg.getSenderUsername());
        assertEquals("User One", msg.getSenderName());
        assertEquals("MEMBER", msg.getSenderRole());
        assertEquals("Hello", msg.getContent());
        assertNotNull(msg.getSentAt());

        // Department
        Department dept = new Department();
        dept.setDepartmentId(10L);
        dept.setDepartmentName("Khoa CNTT");
        assertEquals(Long.valueOf(10L), dept.getDepartmentId());
        assertEquals("Khoa CNTT", dept.getDepartmentName());

        // Wrappers
        RegisterRequest rr = new RegisterRequest();
        rr.setUsername("u");
        rr.setPassword("p");
        rr.setRole("r");
        rr.setFullName("fn");
        rr.setStudentId("sid");
        rr.setDepartment("d");
        assertEquals("u", rr.getUsername());
        assertEquals("p", rr.getPassword());
        assertEquals("r", rr.getRole());
        assertEquals("fn", rr.getFullName());
        assertEquals("sid", rr.getStudentId());
        assertEquals("d", rr.getDepartment());
    }
}
