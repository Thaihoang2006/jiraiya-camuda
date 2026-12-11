package com.example.jiraiya;

import com.example.jiraiya.entity.Project;
import com.example.jiraiya.entity.TaskItem;
import com.example.jiraiya.service.CustomUserDetailsService;
import com.example.jiraiya.service.ProjectSecurityService;
import com.example.jiraiya.service.TeamFlowService;
import com.example.jiraiya.wrapper.TaskWrapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class SecurityAndUserServicesOptimizationTest {

    @Autowired
    private ProjectSecurityService projectSecurityService;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private TeamFlowService teamFlowService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        teamFlowService.initSampleData();
        userDetailsService.initDefaultUsers(passwordEncoder);
    }

    // ==========================================
    // 1. PROJECT SECURITY SERVICE TESTS
    // ==========================================

    @Test
    @DisplayName("isLeader tests: null auth, unauthenticated, admin, project leader, group member, non-leader")
    void testIsLeader() {
        // Null auth
        assertFalse(projectSecurityService.isLeader("PRJ-01", null));

        // Unauthenticated auth
        Authentication unauth = new AnonymousAuthenticationToken("key", "anon", Collections.singletonList(new SimpleGrantedAuthority("ROLE_ANONYMOUS")));
        assertFalse(projectSecurityService.isLeader("PRJ-01", unauth));

        // Admin role
        Authentication adminAuth = new UsernamePasswordAuthenticationToken(
                "superadmin", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN")));
        assertTrue(projectSecurityService.isLeader("PRJ-01", adminAuth));

        // Project leader from project.getLeaderUsername()
        Project prj1 = teamFlowService.getProjectById("PRJ-01");
        String leaderUser = prj1.getLeaderUsername();
        Authentication leaderAuth = new UsernamePasswordAuthenticationToken(
                leaderUser, "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertTrue(projectSecurityService.isLeader("PRJ-01", leaderAuth));

        // Non-existent project
        Authentication randomUserAuth = new UsernamePasswordAuthenticationToken(
                "random_user", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertFalse(projectSecurityService.isLeader("NON-EXISTENT-PRJ", randomUserAuth));

        // Stranger user
        assertFalse(projectSecurityService.isLeader("PRJ-01", randomUserAuth));
    }

    @Test
    @DisplayName("isMember tests: null auth, lecturer, admin, group member, stranger")
    void testIsMember() {
        assertFalse(projectSecurityService.isMember("PRJ-01", null));

        // Admin
        Authentication adminAuth = new UsernamePasswordAuthenticationToken(
                "admin_usr", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN")));
        assertTrue(projectSecurityService.isMember("PRJ-01", adminAuth));

        // Lecturer
        Authentication lecturerAuth = new UsernamePasswordAuthenticationToken(
                "lecturer_usr", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_LECTURER")));
        assertTrue(projectSecurityService.isMember("PRJ-01", lecturerAuth));

        // Leader
        Project prj1 = teamFlowService.getProjectById("PRJ-01");
        Authentication leaderAuth = new UsernamePasswordAuthenticationToken(
                prj1.getLeaderUsername(), "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertTrue(projectSecurityService.isMember("PRJ-01", leaderAuth));

        // Member
        Authentication memberAuth = new UsernamePasswordAuthenticationToken(
                "student", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertTrue(projectSecurityService.isMember("PRJ-01", memberAuth));

        // Stranger
        Authentication strangerAuth = new UsernamePasswordAuthenticationToken(
                "stranger", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertFalse(projectSecurityService.isMember("PRJ-01", strangerAuth));

        // Non-existent project
        assertFalse(projectSecurityService.isMember("NON-EXISTENT-PRJ", strangerAuth));
    }

    @Test
    @DisplayName("canEditTask tests: null auth, admin, null task, leader, assignee, stranger")
    void testCanEditTask() {
        assertFalse(projectSecurityService.canEditTask("TSK-101", null));

        // Admin
        Authentication adminAuth = new UsernamePasswordAuthenticationToken(
                "admin", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN")));
        assertTrue(projectSecurityService.canEditTask("TSK-101", adminAuth));

        // Non-existent task
        Authentication userAuth = new UsernamePasswordAuthenticationToken(
                "student", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertFalse(projectSecurityService.canEditTask("NON-EXISTENT-TSK", userAuth));

        // Task with existing assignee
        TaskItem task102 = teamFlowService.getTaskById("TSK-102");
        assertNotNull(task102);
        Authentication workerAuth = new UsernamePasswordAuthenticationToken(
                task102.getAssignedTo(), "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertTrue(projectSecurityService.canEditTask("TSK-102", workerAuth));

        // Leader can edit
        Project prj1 = teamFlowService.getProjectById("PRJ-01");
        Authentication leaderAuth = new UsernamePasswordAuthenticationToken(
                prj1.getLeaderUsername(), "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertTrue(projectSecurityService.canEditTask("TSK-102", leaderAuth));

        // Stranger cannot edit
        Authentication strangerAuth = new UsernamePasswordAuthenticationToken(
                "stranger_worker", "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        assertFalse(projectSecurityService.canEditTask("TSK-102", strangerAuth));
    }

    // ==========================================
    // 2. CUSTOM USER DETAILS SERVICE TESTS
    // ==========================================

    @Test
    @DisplayName("userDetailsService: userExists, findUserInfo and edge cases")
    void testUserDetailsService_BasicMethods() {
        assertFalse(userDetailsService.userExists(null));
        assertTrue(userDetailsService.userExists("student"));
        assertTrue(userDetailsService.userExists("STUDENT")); // Case insensitive
        assertFalse(userDetailsService.userExists("non_existent_usr"));

        assertNull(userDetailsService.findUserInfo(null));
        CustomUserDetailsService.UserInfo studentInfo = userDetailsService.findUserInfo("student");
        assertNotNull(studentInfo);
        assertEquals("student", studentInfo.getUsername());
        assertEquals("ROLE_STUDENT", studentInfo.getRole());
        assertEquals("Nguyễn Minh Anh", studentInfo.getFullName());
        assertEquals("SV20260001", studentInfo.getStudentId());
        assertEquals("Công nghệ phần mềm", studentInfo.getDepartment());
        assertNotNull(studentInfo.getPasswordHash());
    }

    @Test
    @DisplayName("userDetailsService: registerUser without ROLE_ prefix")
    void testRegisterUser_PrefixHandling() {
        userDetailsService.registerUser(
                "custom_tester", "hashed_pwd", "TESTER", "Custom Tester", "TEST01", "QA Dept");
        CustomUserDetailsService.UserInfo info = userDetailsService.findUserInfo("custom_tester");
        assertNotNull(info);
        assertEquals("ROLE_TESTER", info.getRole());
        assertEquals("QA Dept", info.getDepartment());
    }

    @Test
    @DisplayName("userDetailsService: loadUserByUsername success and UsernameNotFoundException")
    void testLoadUserByUsername() {
        UserDetails details = userDetailsService.loadUserByUsername("admin");
        assertNotNull(details);
        assertEquals("admin", details.getUsername());
        assertTrue(details.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")));

        assertThrows(UsernameNotFoundException.class, () ->
                userDetailsService.loadUserByUsername("completely_unknown_user"));
    }

    @Test
    @DisplayName("Deputy role: promote active member, verify isManager & canDeleteTask, revoke back to member")
    void testDeputyRoleLifecycleAndPermissions() {
        String testUser = "deputy_test_" + System.currentTimeMillis() + "@sv.edu.vn";
        teamFlowService.removeMember("PRJ-01", "deputy_test@sv.edu.vn");
        com.example.jiraiya.wrapper.MemberWrapper mWrap = new com.example.jiraiya.wrapper.MemberWrapper();
        mWrap.setUsername(testUser);
        mWrap.setFullName("Deputy Test");
        mWrap.setRoleInGroup("MEMBER");
        mWrap.setStatus("PENDING");
        com.example.jiraiya.entity.ProjectMember added = teamFlowService.addMember("PRJ-01", mWrap);

        try {
            Authentication depAuth = new UsernamePasswordAuthenticationToken(
                    testUser, "pwd", Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));

            // Cannot promote PENDING member to DEPUTY
            assertThrows(com.example.jiraiya.exception.BusinessException.class,
                    () -> teamFlowService.updateMemberRole("PRJ-01", added.getId(), "DEPUTY"));

            // Accept invitation -> ACTIVE -> promote to DEPUTY
            teamFlowService.respondToInvitation("PRJ-01", added.getId(), testUser, true);
            teamFlowService.updateMemberRole("PRJ-01", added.getId(), "DEPUTY");

            assertFalse(projectSecurityService.isLeader("PRJ-01", depAuth));
            assertTrue(projectSecurityService.isDeputy("PRJ-01", depAuth));
            assertTrue(projectSecurityService.isManager("PRJ-01", depAuth));

            List<TaskItem> prjTasks = teamFlowService.getTasks("PRJ-01", null, null);
            if (!prjTasks.isEmpty()) {
                assertTrue(projectSecurityService.canDeleteTask(prjTasks.get(0).getId(), depAuth));
            }

            // Revoke DEPUTY back to MEMBER
            teamFlowService.updateMemberRole("PRJ-01", added.getId(), "MEMBER");
            assertFalse(projectSecurityService.isDeputy("PRJ-01", depAuth));
            assertFalse(projectSecurityService.isManager("PRJ-01", depAuth));
            if (!prjTasks.isEmpty()) {
                assertFalse(projectSecurityService.canDeleteTask(prjTasks.get(0).getId(), depAuth));
            }
        } finally {
            teamFlowService.removeMember("PRJ-01", added.getId());
        }
    }
}
