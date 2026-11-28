package com.example.demo.service;

import com.example.demo.entity.*;
import com.example.demo.exception.BusinessException;
import com.example.demo.wrapper.*;
import jakarta.annotation.PostConstruct;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Service trung tâm xử lý nghiệp vụ Quản lý Đồ án & Nhóm học tập TeamFlow.
 * Quản lý Dự án, Thành viên & Phân quyền nhóm (Leader/Member), Nhiệm vụ, Lịch và Chat.
 * Tích hợp đồng bộ xuyên suốt với cơ sở dữ liệu MySQL và quy trình Camunda BPMN.
 */
@Service
@Transactional
public class TeamFlowService {

    private static final Logger logger = LoggerFactory.getLogger(TeamFlowService.class);

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired(required = false)
    private PlatformTransactionManager transactionManager;

    private final Map<String, Project> projectMap = new ConcurrentHashMap<>();
    private final Map<String, List<ProjectMember>> memberMap = new ConcurrentHashMap<>();
    private final Map<String, TaskItem> taskMap = new ConcurrentHashMap<>();
    private final Map<String, ProjectEvent> eventMap = new ConcurrentHashMap<>();
    private final Map<String, List<ChatMessageItem>> chatMap = new ConcurrentHashMap<>();
    private final Map<String, Sprint> sprintMap = new ConcurrentHashMap<>();
    private final Map<String, Repository> repoMap = new ConcurrentHashMap<>();

    @PostConstruct
    public void initSampleData() {
        if (transactionManager != null) {
            new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
                initSampleDataInternal();
            });
        } else {
            initSampleDataInternal();
        }
    }

    private void initSampleDataInternal() {
        if (entityManager != null) {
            try {
                Long projectCount = entityManager.createQuery("SELECT count(p) FROM Project p", Long.class).getSingleResult();
                if (projectCount != null && projectCount > 0) {
                    logger.info("TeamFlow database already has {} projects. Loading from MySQL DB...", projectCount);
                    loadDataFromDatabase();
                    return;
                }
            } catch (Exception ex) {
                logger.warn("Could not query DB for existing projects, falling back to seed creation: {}", ex.getMessage());
            }
        }

        if (projectMap.isEmpty()) {
            logger.info("Initializing TeamFlow default sample data for Projects, Tasks, and Members...");

            // 1. Dự án 1: PRJ-01
            Project p1 = new Project(
                    "PRJ-01",
                    "Xây dựng Website Thương mại Điện tử B2C",
                    "INT3306",
                    "Phát triển ứng dụng Web",
                    "Hệ thống bán lẻ điện máy trực tuyến tích hợp thanh toán VNPAY và quản lý kho hàng.",
                    "IN_PROGRESS",
                    75,
                    "student",
                    "Nguyễn Minh Anh",
                    "lecturer@vju.ac.vn",
                    "2026-09-01",
                    "2026-11-20"
            );
            projectMap.put(p1.getId(), p1);
            persistToDb(p1);

            // Thành viên nhóm PRJ-01
            List<ProjectMember> m1 = new ArrayList<>();
            ProjectMember pm1 = new ProjectMember("MBR-101", "PRJ-01", "student", "Nguyễn Minh Anh", "SV20260001", "LEADER");
            ProjectMember pm2 = new ProjectMember("MBR-102", "PRJ-01", "hoangnam", "Lê Hoàng Nam", "SV20260002", "MEMBER");
            ProjectMember pm3 = new ProjectMember("MBR-103", "PRJ-01", "thuyduong", "Phạm Thùy Dương", "SV20260003", "MEMBER");
            m1.add(pm1);
            m1.add(pm2);
            m1.add(pm3);
            memberMap.put(p1.getId(), m1);
            persistToDb(pm1);
            persistToDb(pm2);
            persistToDb(pm3);

            // Sprints của PRJ-01 (Scrum)
            Sprint sp1 = new Sprint("SPR-01", "PRJ-01", "Sprint 1", "Thiết lập kiến trúc backend và đặc tả CSDL", "2026-10-01", "2026-10-15", "COMPLETED", 1);
            Sprint sp2 = new Sprint("SPR-02", "PRJ-01", "Sprint 2", "Tích hợp VNPAY Sandbox và giao diện checkout", "2026-10-16", "2026-11-05", "ACTIVE", 2);
            Sprint sp3 = new Sprint("SPR-03", "PRJ-01", "Sprint 3", "Báo cáo doanh thu và chuẩn bị nghiệm thu", "2026-11-06", "2026-11-20", "FUTURE", 3);
            sprintMap.put(sp1.getId(), sp1);
            sprintMap.put(sp2.getId(), sp2);
            sprintMap.put(sp3.getId(), sp3);
            persistToDb(sp1);
            persistToDb(sp2);
            persistToDb(sp3);

            // Repositories của PRJ-01
            Repository r1 = new Repository("REPO-01", "PRJ-01", "teamflow-core-service", "Backend REST API & Camunda BPMN Engine", "PRIVATE", "Java", "main", "https://github.com/teamflow-edu/teamflow-core.git", "GITHUB");
            Repository r2 = new Repository("REPO-02", "PRJ-01", "teamflow-web-frontend", "Single Page Application Jira-like UI", "PRIVATE", "JavaScript", "main", "https://github.com/teamflow-edu/teamflow-web.git", "GITHUB");
            repoMap.put(r1.getId(), r1);
            repoMap.put(r2.getId(), r2);
            persistToDb(r1);
            persistToDb(r2);

            // Nhiệm vụ / Jira Issues của PRJ-01
            // Epic cha
            TaskItem tEpic = new TaskItem("TSK-100", "PRJ-01", "Hạ tầng Thanh toán & Đơn hàng B2C",
                    "Epic tổng hợp toàn bộ các tính năng giỏ hàng, thanh toán và xử lý đơn hàng.", "Nguyễn Minh Anh", "Nguyễn Minh Anh", "2026-11-20", "HIGH", "DOING");
            tEpic.setIssueKey("TF-100");
            tEpic.setIssueType("EPIC");
            tEpic.setStoryPoints(21);
            taskMap.put(tEpic.getId(), tEpic);
            persistToDb(tEpic);

            TaskItem t1 = new TaskItem("TSK-101", "PRJ-01", "Thiết kế CSDL quan hệ cho Giỏ hàng & Đơn hàng",
                    "Tạo sơ đồ ERD chuẩn 3NF và viết file script migration MySQL.", "Nguyễn Minh Anh", "Nguyễn Minh Anh", "2026-10-25", "HIGH", "DONE");
            t1.setIssueKey("TF-101");
            t1.setIssueType("TASK");
            t1.setStoryPoints(5);
            t1.setSprintId("SPR-02");
            t1.setEpicKey("TF-100");
            t1.setResolution("DONE");

            TaskItem t2 = new TaskItem("TSK-102", "PRJ-01", "Tích hợp cổng thanh toán trực tuyến VNPAY Sandbox",
                    "Cấu hình checksum SHA256 và viết endpoint callback IPN.", "Lê Hoàng Nam", "Nguyễn Minh Anh", "2026-10-30", "URGENT", "DOING");
            t2.setIssueKey("TF-102");
            t2.setIssueType("STORY");
            t2.setStoryPoints(8);
            t2.setSprintId("SPR-02");
            t2.setEpicKey("TF-100");

            TaskItem t3 = new TaskItem("TSK-103", "PRJ-01", "Xây dựng giao diện Responsive quản lý đơn hàng",
                    "Thiết kế bảng dữ liệu, lọc theo trạng thái và hỗ trợ xuất file Excel.", "Phạm Thùy Dương", "Nguyễn Minh Anh", "2026-11-05", "MEDIUM", "TODO");
            t3.setIssueKey("TF-103");
            t3.setIssueType("STORY");
            t3.setStoryPoints(5);
            t3.setSprintId("SPR-02");
            t3.setEpicKey("TF-100");

            TaskItem tBug = new TaskItem("TSK-104", "PRJ-01", "Lỗi lệch tổng tiền giỏ hàng khi áp dụng voucher giảm giá",
                    "Khi người dùng áp dụng voucher 10%, tiền ship bị tính giảm giá sai quy định.", "Lê Hoàng Nam", "Nguyễn Minh Anh", "2026-10-29", "HIGH", "IN_REVIEW");
            tBug.setIssueKey("TF-104");
            tBug.setIssueType("BUG");
            tBug.setStoryPoints(3);
            tBug.setSprintId("SPR-02");
            tBug.setEpicKey("TF-100");

            TaskItem tBacklog1 = new TaskItem("TSK-105", "PRJ-01", "Hệ thống thông báo đẩy & Email xác nhận đơn hàng",
                    "Gửi email hóa đơn điện tử PDF ngay sau khi thanh toán thành công.", "Phạm Thùy Dương", "Nguyễn Minh Anh", "2026-11-15", "MEDIUM", "TODO");
            tBacklog1.setIssueKey("TF-105");
            tBacklog1.setIssueType("STORY");
            tBacklog1.setStoryPoints(5);
            tBacklog1.setEpicKey("TF-100");

            TaskItem tBacklog2 = new TaskItem("TSK-106", "PRJ-01", "Tối ưu hóa Lighthouse Core Web Vitals trên Mobile",
                    "Đạt chỉ số Performance > 90 và LCP < 2.5s.", "Nguyễn Minh Anh", "Nguyễn Minh Anh", "2026-11-18", "LOW", "TODO");
            tBacklog2.setIssueKey("TF-106");
            tBacklog2.setIssueType("TASK");
            tBacklog2.setStoryPoints(3);

            taskMap.put(t1.getId(), t1);
            taskMap.put(t2.getId(), t2);
            taskMap.put(t3.getId(), t3);
            taskMap.put(tBug.getId(), tBug);
            taskMap.put(tBacklog1.getId(), tBacklog1);
            taskMap.put(tBacklog2.getId(), tBacklog2);

            persistToDb(t1);
            persistToDb(t2);
            persistToDb(t3);
            persistToDb(tBug);
            persistToDb(tBacklog1);
            persistToDb(tBacklog2);

            // 2. Dự án 2: PRJ-02
            Project p2 = new Project(
                    "PRJ-02",
                    "Phân tích & Thiết kế Hệ thống Quản lý Thư viện Số",
                    "INT3110",
                    "Phân tích & Thiết kế HTTT",
                    "Khảo sát yêu cầu, mô hình hóa Use Case, Sequence Diagram và đặc tả kiến trúc microservices.",
                    "IN_PROGRESS",
                    40,
                    "student",
                    "Nguyễn Minh Anh",
                    "lecturer@vju.ac.vn",
                    "2026-09-15",
                    "2026-12-10"
            );
            projectMap.put(p2.getId(), p2);
            persistToDb(p2);

            List<ProjectMember> m2 = new ArrayList<>();
            ProjectMember pm4 = new ProjectMember("MBR-201", "PRJ-02", "student", "Nguyễn Minh Anh", "SV20260001", "MEMBER");
            ProjectMember pm5 = new ProjectMember("MBR-202", "PRJ-02", "quanghuy", "Vũ Quang Huy", "SV20260008", "LEADER");
            m2.add(pm4);
            m2.add(pm5);
            memberMap.put(p2.getId(), m2);
            persistToDb(pm4);
            persistToDb(pm5);

            TaskItem t4 = new TaskItem("TSK-201", "PRJ-02", "Vẽ biểu đồ Use Case tổng quát cho toàn hệ thống",
                    "Đặc tả use case mượn trả sách, tra cứu tài liệu và gia hạn tự động.", "Nguyễn Minh Anh", "Vũ Quang Huy", "2026-11-02", "MEDIUM", "DOING");
            taskMap.put(t4.getId(), t4);
            persistToDb(t4);

            // Sự kiện / Deadlines
            eventMap.put("EVT-01", new ProjectEvent("EVT-01", "PRJ-01", "Nộp Báo cáo Tiến độ Giữa kỳ Sprint 2", "2026-10-28", "DEADLINE", "Cổng nộp bài LMS"));
            eventMap.put("EVT-02", new ProjectEvent("EVT-02", "PRJ-01", "Họp nhóm Sprint Review & Demo UI", "2026-10-29", "MEETING", "Google Meet / Phòng 302"));
            eventMap.put("EVT-03", new ProjectEvent("EVT-03", "PRJ-02", "Thuyết trình Báo cáo Khảo sát Yêu cầu", "2026-11-04", "CLASS", "Giảng đường G2-301"));

            // Tin nhắn chat
            List<ChatMessageItem> c1 = new ArrayList<>();
            c1.add(new ChatMessageItem("MSG-01", "PRJ-01", "student", "Nguyễn Minh Anh", "LEADER", "Chào cả nhóm, mọi người nhớ cập nhật trạng thái checklist task tuần này nhé!"));
            c1.add(new ChatMessageItem("MSG-02", "PRJ-01", "hoangnam", "Lê Hoàng Nam", "MEMBER", "Mình đang viết module thanh toán VNPAY, dự kiến tối mai xong bản thử nghiệm nhé nhóm trưởng."));
            chatMap.put("PRJ-01", c1);
        }
    }

    private void persistToDb(Object entity) {
        if (entityManager != null) {
            try {
                entityManager.persist(entity);
            } catch (Exception ex) {
                logger.warn("Could not persist initial entity to DB: {}", ex.getMessage());
            }
        }
    }

    private void loadDataFromDatabase() {
        if (entityManager == null) return;
        try {
            List<Project> dbProjects = entityManager.createQuery("SELECT p FROM Project p", Project.class).getResultList();
            projectMap.clear();
            for (Project p : dbProjects) {
                projectMap.put(p.getId(), p);
            }

            List<ProjectMember> dbMembers = entityManager.createQuery("SELECT m FROM ProjectMember m", ProjectMember.class).getResultList();
            memberMap.clear();
            for (ProjectMember m : dbMembers) {
                memberMap.computeIfAbsent(m.getProjectId(), k -> new ArrayList<>()).add(m);
            }

            List<Sprint> dbSprints = entityManager.createQuery("SELECT s FROM Sprint s", Sprint.class).getResultList();
            sprintMap.clear();
            for (Sprint sp : dbSprints) {
                sprintMap.put(sp.getId(), sp);
            }

            List<TaskItem> dbTasks = entityManager.createQuery("SELECT t FROM TaskItem t", TaskItem.class).getResultList();
            taskMap.clear();
            for (TaskItem t : dbTasks) {
                taskMap.put(t.getId(), t);
            }

            List<Repository> dbRepos = entityManager.createQuery("SELECT r FROM Repository r", Repository.class).getResultList();
            repoMap.clear();
            for (Repository r : dbRepos) {
                repoMap.put(r.getId(), r);
            }

            if (eventMap.isEmpty()) {
                eventMap.put("EVT-01", new ProjectEvent("EVT-01", "PRJ-01", "Nộp Báo cáo Tiến độ Giữa kỳ Sprint 2", "2026-10-28", "DEADLINE", "Cổng nộp bài LMS"));
                eventMap.put("EVT-02", new ProjectEvent("EVT-02", "PRJ-01", "Họp nhóm Sprint Review & Demo UI", "2026-10-29", "MEETING", "Google Meet / Phòng 302"));
                eventMap.put("EVT-03", new ProjectEvent("EVT-03", "PRJ-02", "Thuyết trình Báo cáo Khảo sát Yêu cầu", "2026-11-04", "CLASS", "Giảng đường G2-301"));
            }
            if (chatMap.isEmpty()) {
                List<ChatMessageItem> c1 = new ArrayList<>();
                c1.add(new ChatMessageItem("MSG-01", "PRJ-01", "student", "Nguyễn Minh Anh", "LEADER", "Chào cả nhóm, mọi người nhớ cập nhật trạng thái checklist task tuần này nhé!"));
                c1.add(new ChatMessageItem("MSG-02", "PRJ-01", "hoangnam", "Lê Hoàng Nam", "MEMBER", "Mình đang viết module thanh toán VNPAY, dự kiến tối mai xong bản thử nghiệm nhé nhóm trưởng."));
                chatMap.put("PRJ-01", c1);
            }
        } catch (Exception ex) {
            logger.warn("Error loading data from MySQL database: {}", ex.getMessage());
        }
    }

    // ==========================================
    // 1. DỰ ÁN (PROJECTS)
    // ==========================================

    public List<Project> getAllProjects() {
        return new ArrayList<>(projectMap.values());
    }

    public List<Project> getProjectsForUser(String username, String role) {
        if (role != null && (role.contains("ADMIN") || role.contains("LECTURER"))) {
            return getAllProjects();
        }
        if (username == null) return Collections.emptyList();

        final String u = username.toLowerCase();
        return projectMap.values().stream()
                .filter(p -> {
                    if (p.getLeaderUsername() != null && p.getLeaderUsername().equalsIgnoreCase(u)) {
                        return true;
                    }
                    List<ProjectMember> members = memberMap.get(p.getId());
                    if (members != null) {
                        return members.stream().anyMatch(m -> m.getUsername().equalsIgnoreCase(u));
                    }
                    return false;
                })
                .collect(Collectors.toList());
    }

    public Project getProjectById(String id) {
        if (id == null) return null;
        return projectMap.get(id);
    }

    public Project createProject(ProjectWrapper wrapper, String currentUsername, String currentFullName) {
        if (wrapper == null || wrapper.getName() == null || wrapper.getName().trim().isEmpty()) {
            throw new BusinessException("Tên dự án không được để trống!");
        }

        String id = wrapper.getId();
        if (id == null || id.trim().isEmpty()) {
            id = "PRJ-" + String.format("%02d", projectMap.size() + 1);
        }

        String leaderUser = wrapper.getLeaderUsername() != null ? wrapper.getLeaderUsername() : currentUsername;
        String leaderName = wrapper.getLeaderName() != null ? wrapper.getLeaderName() : currentFullName;

        Project project = new Project(
                id,
                wrapper.getName(),
                wrapper.getCode() != null ? wrapper.getCode() : "HP2026",
                wrapper.getCourseName() != null ? wrapper.getCourseName() : "Đồ án chuyên ngành",
                wrapper.getDescription(),
                wrapper.getStatus() != null ? wrapper.getStatus() : "PLANNING",
                wrapper.getProgress() != null ? wrapper.getProgress() : 0,
                leaderUser,
                leaderName,
                wrapper.getLecturerEmail(),
                wrapper.getStartDate() != null ? wrapper.getStartDate() : "2026-10-01",
                wrapper.getDueDate() != null ? wrapper.getDueDate() : "2026-12-30"
        );

        projectMap.put(project.getId(), project);

        // Tự động gán người tạo làm Nhóm trưởng (Leader) trong danh sách thành viên
        List<ProjectMember> members = new ArrayList<>();
        ProjectMember pm = new ProjectMember(
                "MBR-" + System.currentTimeMillis(),
                project.getId(),
                leaderUser,
                leaderName,
                "SV" + System.currentTimeMillis() % 100000,
                "LEADER"
        );
        members.add(pm);
        memberMap.put(project.getId(), members);

        if (entityManager != null) {
            try {
                entityManager.persist(project);
                entityManager.persist(pm);
            } catch (Exception ex) {
                logger.warn("Could not persist project to DB: {}", ex.getMessage());
            }
        }

        logger.info("Created new project: {} by leader: {}", project.getId(), leaderUser);
        return project;
    }

    public Project updateProject(String id, ProjectWrapper wrapper) {
        Project existing = projectMap.get(id);
        if (existing == null) {
            throw new BusinessException("Không tìm thấy dự án với mã: " + id);
        }

        if (wrapper.getName() != null) existing.setName(wrapper.getName());
        if (wrapper.getCode() != null) existing.setCode(wrapper.getCode());
        if (wrapper.getCourseName() != null) existing.setCourseName(wrapper.getCourseName());
        if (wrapper.getDescription() != null) existing.setDescription(wrapper.getDescription());
        if (wrapper.getStatus() != null) existing.setStatus(wrapper.getStatus());
        if (wrapper.getProgress() != null) existing.setProgress(wrapper.getProgress());
        if (wrapper.getLecturerEmail() != null) existing.setLecturerEmail(wrapper.getLecturerEmail());
        if (wrapper.getStartDate() != null) existing.setStartDate(wrapper.getStartDate());
        if (wrapper.getDueDate() != null) existing.setDueDate(wrapper.getDueDate());
        if (wrapper.getLeaderUsername() != null) existing.setLeaderUsername(wrapper.getLeaderUsername());
        if (wrapper.getLeaderName() != null) existing.setLeaderName(wrapper.getLeaderName());

        if (entityManager != null) {
            try {
                entityManager.merge(existing);
            } catch (Exception ex) {
                logger.warn("Could not merge project to DB: {}", ex.getMessage());
            }
        }

        return existing;
    }

    public boolean deleteProject(String id) {
        if (!projectMap.containsKey(id)) {
            return false;
        }
        projectMap.remove(id);
        memberMap.remove(id);
        taskMap.values().removeIf(t -> id.equals(t.getProjectId()));
        eventMap.values().removeIf(e -> id.equals(e.getProjectId()));
        chatMap.remove(id);

        if (entityManager != null) {
            try {
                Project managed = entityManager.find(Project.class, id);
                if (managed != null) {
                    entityManager.remove(managed);
                }
            } catch (Exception ex) {
                logger.warn("Could not remove project from DB: {}", ex.getMessage());
            }
        }
        return true;
    }

    // ==========================================
    // 2. THÀNH VIÊN & PHÂN QUYỀN NHÓM (MEMBERS)
    // ==========================================

    public List<ProjectMember> getMembersByProjectId(String projectId) {
        List<ProjectMember> list = memberMap.get(projectId);
        return list != null ? new ArrayList<>(list) : Collections.emptyList();
    }

    public ProjectMember addMember(String projectId, MemberWrapper wrapper) {
        if (wrapper == null || wrapper.getUsername() == null) {
            throw new BusinessException("Tài khoản thành viên không hợp lệ!");
        }

        List<ProjectMember> members = memberMap.computeIfAbsent(projectId, k -> new ArrayList<>());
        for (ProjectMember m : members) {
            if (m.getUsername().equalsIgnoreCase(wrapper.getUsername())) {
                throw new BusinessException("Thành viên này đã có trong nhóm dự án!");
            }
        }

        String memberId = "MBR-" + (System.currentTimeMillis() % 1000000);
        ProjectMember member = new ProjectMember(
                memberId,
                projectId,
                wrapper.getUsername(),
                wrapper.getFullName() != null ? wrapper.getFullName() : wrapper.getUsername(),
                wrapper.getStudentId() != null ? wrapper.getStudentId() : "SV" + (System.currentTimeMillis() % 10000),
                wrapper.getRoleInGroup() != null ? wrapper.getRoleInGroup() : "MEMBER"
        );

        members.add(member);
        return member;
    }

    public ProjectMember updateMemberRole(String projectId, String memberId, String newRole) {
        List<ProjectMember> members = memberMap.get(projectId);
        if (members == null) {
            throw new BusinessException("Dự án chưa có danh sách thành viên!");
        }

        for (ProjectMember m : members) {
            if (m.getId().equals(memberId) || m.getUsername().equalsIgnoreCase(memberId)) {
                m.setRoleInGroup(newRole.toUpperCase());
                // Nếu đổi thành LEADER, cập nhật luôn thông tin leader của dự án
                if ("LEADER".equalsIgnoreCase(newRole)) {
                    Project p = projectMap.get(projectId);
                    if (p != null) {
                        p.setLeaderUsername(m.getUsername());
                        p.setLeaderName(m.getFullName());
                    }
                }
                return m;
            }
        }
        throw new BusinessException("Không tìm thấy thành viên trong dự án!");
    }

    public boolean removeMember(String projectId, String memberId) {
        List<ProjectMember> members = memberMap.get(projectId);
        if (members == null) return false;

        return members.removeIf(m -> m.getId().equals(memberId) || m.getUsername().equalsIgnoreCase(memberId));
    }

    // ==========================================
    // 3. NHIỆM VỤ (TASKS)
    // ==========================================

    public List<TaskItem> getTasks(String projectId, String status, String assignedTo) {
        return taskMap.values().stream()
                .filter(t -> projectId == null || projectId.trim().isEmpty() || projectId.equalsIgnoreCase(t.getProjectId()))
                .filter(t -> status == null || status.trim().isEmpty() || status.equalsIgnoreCase(t.getStatus()))
                .filter(t -> assignedTo == null || assignedTo.trim().isEmpty() || t.getAssignedTo() != null && t.getAssignedTo().toLowerCase().contains(assignedTo.toLowerCase()))
                .collect(Collectors.toList());
    }

    public TaskItem getTaskById(String taskId) {
        return taskMap.get(taskId);
    }

    public TaskItem createTask(TaskWrapper wrapper, String currentUsername) {
        if (wrapper == null || wrapper.getTitle() == null || wrapper.getTitle().trim().isEmpty()) {
            throw new BusinessException("Tiêu đề nhiệm vụ không được để trống!");
        }

        String id = wrapper.getId();
        if (id == null || id.trim().isEmpty()) {
            id = "TSK-" + (100 + taskMap.size() + 1);
        }

        TaskItem task = new TaskItem(
                id,
                wrapper.getProjectId() != null ? wrapper.getProjectId() : "PRJ-01",
                wrapper.getTitle(),
                wrapper.getDescription(),
                wrapper.getAssignedTo() != null ? wrapper.getAssignedTo() : currentUsername,
                wrapper.getAssignedBy() != null ? wrapper.getAssignedBy() : currentUsername,
                wrapper.getDueDate() != null ? wrapper.getDueDate() : "2026-11-15",
                wrapper.getPriority() != null ? wrapper.getPriority() : "MEDIUM",
                wrapper.getStatus() != null ? wrapper.getStatus() : "TODO"
        );
        task.setChecklistJson(wrapper.getChecklistJson());

        // Jira Issue Fields
        task.setIssueKey(wrapper.getIssueKey() != null ? wrapper.getIssueKey() : "TF-" + (100 + taskMap.size() + 1));
        task.setIssueType(wrapper.getIssueType() != null ? wrapper.getIssueType().toUpperCase() : "TASK");
        task.setEpicKey(wrapper.getEpicKey());
        task.setParentId(wrapper.getParentId());
        task.setStoryPoints(wrapper.getStoryPoints() != null ? wrapper.getStoryPoints() : 3);
        task.setOriginalEstimate(wrapper.getOriginalEstimate());
        task.setRemainingEstimate(wrapper.getRemainingEstimate());
        task.setSprintId(wrapper.getSprintId());
        task.setLabels(wrapper.getLabels());
        task.setComponents(wrapper.getComponents());
        task.setFixVersion(wrapper.getFixVersion());
        task.setReporter(wrapper.getReporter() != null ? wrapper.getReporter() : currentUsername);
        task.setResolution(wrapper.getResolution() != null ? wrapper.getResolution() : "UNRESOLVED");
        task.setLinksJson(wrapper.getLinksJson());

        taskMap.put(task.getId(), task);

        if (entityManager != null) {
            try {
                entityManager.persist(task);
            } catch (Exception ex) {
                logger.warn("Could not persist task to DB: {}", ex.getMessage());
            }
        }

        return task;
    }

    public TaskItem updateTask(String id, TaskWrapper wrapper) {
        TaskItem existing = taskMap.get(id);
        if (existing == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + id);
        }

        // Camunda Lock Rule: Không cho phép tự ý chuyển DONE nếu nhiệm vụ đang trong quy trình phê duyệt Camunda
        if (wrapper.getStatus() != null) {
            if ("DONE".equalsIgnoreCase(wrapper.getStatus()) && ("IN_REVIEW".equalsIgnoreCase(existing.getStatus()) || "REWORK".equalsIgnoreCase(existing.getStatus()))) {
                throw new BusinessException("Nhiệm vụ này đang trong quy trình Camunda BPMN. Không thể tự ý chuyển trạng thái sang DONE mà không qua phê duyệt Camunda!");
            }
            existing.setStatus(wrapper.getStatus());
        }

        if (wrapper.getTitle() != null) existing.setTitle(wrapper.getTitle());
        if (wrapper.getDescription() != null) existing.setDescription(wrapper.getDescription());
        if (wrapper.getAssignedTo() != null) existing.setAssignedTo(wrapper.getAssignedTo());
        if (wrapper.getDueDate() != null) existing.setDueDate(wrapper.getDueDate());
        if (wrapper.getPriority() != null) existing.setPriority(wrapper.getPriority());
        if (wrapper.getChecklistJson() != null) existing.setChecklistJson(wrapper.getChecklistJson());

        // Jira Issue Fields Update
        if (wrapper.getIssueKey() != null) existing.setIssueKey(wrapper.getIssueKey());
        if (wrapper.getIssueType() != null) existing.setIssueType(wrapper.getIssueType());
        if (wrapper.getEpicKey() != null) existing.setEpicKey(wrapper.getEpicKey());
        if (wrapper.getParentId() != null) existing.setParentId(wrapper.getParentId());
        if (wrapper.getStoryPoints() != null) existing.setStoryPoints(wrapper.getStoryPoints());
        if (wrapper.getOriginalEstimate() != null) existing.setOriginalEstimate(wrapper.getOriginalEstimate());
        if (wrapper.getRemainingEstimate() != null) existing.setRemainingEstimate(wrapper.getRemainingEstimate());
        if (wrapper.getSprintId() != null) existing.setSprintId(wrapper.getSprintId());
        if (wrapper.getLabels() != null) existing.setLabels(wrapper.getLabels());
        if (wrapper.getComponents() != null) existing.setComponents(wrapper.getComponents());
        if (wrapper.getFixVersion() != null) existing.setFixVersion(wrapper.getFixVersion());
        if (wrapper.getReporter() != null) existing.setReporter(wrapper.getReporter());
        if (wrapper.getResolution() != null) existing.setResolution(wrapper.getResolution());
        if (wrapper.getLinksJson() != null) existing.setLinksJson(wrapper.getLinksJson());

        if (entityManager != null) {
            try {
                entityManager.merge(existing);
            } catch (Exception ex) {
                logger.warn("Could not merge task to DB: {}", ex.getMessage());
            }
        }

        return existing;
    }

    public TaskItem updateTaskStatus(String id, String status) {
        TaskItem existing = taskMap.get(id);
        if (existing == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + id);
        }

        // Camunda Lock Rule: Backend từ chối trực tiếp nếu cố ý chuyển sang DONE mà đang do Camunda kiểm soát
        if ("DONE".equalsIgnoreCase(status) && ("IN_REVIEW".equalsIgnoreCase(existing.getStatus()) || "REWORK".equalsIgnoreCase(existing.getStatus()))) {
            throw new BusinessException("Nhiệm vụ này đang trong quy trình Camunda BPMN. Không thể tự ý chuyển trạng thái sang DONE mà không qua phê duyệt Camunda!");
        }

        existing.setStatus(status.toUpperCase());
        if ("DONE".equalsIgnoreCase(status)) {
            existing.setResolution("DONE");
        } else {
            existing.setResolution("UNRESOLVED");
        }

        if (entityManager != null) {
            try {
                entityManager.merge(existing);
            } catch (Exception ex) {
                logger.warn("Could not merge task status to DB: {}", ex.getMessage());
            }
        }

        return existing;
    }

    /**
     * Phương thức nội bộ dành riêng cho Camunda Service Task (Delegate) khi Nhóm trưởng đã phê duyệt hoàn tất
     */
    public TaskItem completeTaskByWorkflow(String taskId) {
        TaskItem existing = taskMap.get(taskId);
        if (existing == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + taskId);
        }
        existing.setStatus("DONE");
        existing.setResolution("DONE");
        if (entityManager != null) {
            try {
                entityManager.merge(existing);
            } catch (Exception ex) {
                logger.warn("Could not merge workflow completed task to DB: {}", ex.getMessage());
            }
        }
        logger.info(">>> [WORKFLOW SERVICE TASK] Successfully completed task '{}' via Camunda Workflow engine.", taskId);
        return existing;
    }

    public boolean deleteTask(String id) {
        TaskItem removed = taskMap.remove(id);
        if (removed == null) {
            return false;
        }
        if (entityManager != null) {
            try {
                TaskItem managed = entityManager.find(TaskItem.class, id);
                if (managed != null) {
                    entityManager.remove(managed);
                }
            } catch (Exception ex) {
                logger.warn("Could not remove task from DB: {}", ex.getMessage());
            }
        }
        return true;
    }

    // ==========================================
    // SPRINTS (SCRUM MANAGEMENT)
    // ==========================================

    public List<Sprint> getSprints(String projectId) {
        return sprintMap.values().stream()
                .filter(s -> projectId == null || projectId.trim().isEmpty() || projectId.equalsIgnoreCase(s.getProjectId()))
                .sorted(Comparator.comparingInt(Sprint::getSequence))
                .collect(Collectors.toList());
    }

    public Sprint getSprintById(String id) {
        return sprintMap.get(id);
    }

    public Sprint createSprint(SprintWrapper wrapper) {
        if (wrapper == null || wrapper.getName() == null || wrapper.getName().trim().isEmpty()) {
            throw new BusinessException("Tên Sprint không được để trống!");
        }
        String id = wrapper.getId();
        if (id == null || id.trim().isEmpty()) {
            id = "SPR-0" + (sprintMap.size() + 1);
        }
        Sprint sprint = new Sprint(
                id,
                wrapper.getProjectId() != null ? wrapper.getProjectId() : "PRJ-01",
                wrapper.getName(),
                wrapper.getGoal(),
                wrapper.getStartDate(),
                wrapper.getEndDate(),
                wrapper.getStatus() != null ? wrapper.getStatus() : "FUTURE",
                wrapper.getSequence() != null ? wrapper.getSequence() : (sprintMap.size() + 1)
        );
        sprintMap.put(sprint.getId(), sprint);

        if (entityManager != null) {
            try {
                entityManager.persist(sprint);
            } catch (Exception ex) {
                logger.warn("Could not persist sprint to DB: {}", ex.getMessage());
            }
        }

        return sprint;
    }

    public Sprint updateSprint(String id, SprintWrapper wrapper) {
        Sprint existing = sprintMap.get(id);
        if (existing == null) {
            throw new BusinessException("Không tìm thấy Sprint với mã: " + id);
        }
        if (wrapper.getName() != null) existing.setName(wrapper.getName());
        if (wrapper.getGoal() != null) existing.setGoal(wrapper.getGoal());
        if (wrapper.getStartDate() != null) existing.setStartDate(wrapper.getStartDate());
        if (wrapper.getEndDate() != null) existing.setEndDate(wrapper.getEndDate());
        if (wrapper.getStatus() != null) existing.setStatus(wrapper.getStatus());
        if (wrapper.getSequence() != null) existing.setSequence(wrapper.getSequence());

        if (entityManager != null) {
            try {
                entityManager.merge(existing);
            } catch (Exception ex) {
                logger.warn("Could not merge sprint to DB: {}", ex.getMessage());
            }
        }

        return existing;
    }

    public boolean deleteSprint(String id) {
        Sprint removed = sprintMap.remove(id);
        if (removed == null) {
            return false;
        }
        if (entityManager != null) {
            try {
                Sprint managed = entityManager.find(Sprint.class, id);
                if (managed != null) {
                    entityManager.remove(managed);
                }
            } catch (Exception ex) {
                logger.warn("Could not remove sprint from DB: {}", ex.getMessage());
            }
        }
        return true;
    }

    // ==========================================
    // REPOSITORIES (SOURCE CODE COLLABORATION)
    // ==========================================

    public List<Repository> getRepositories(String projectId) {
        return repoMap.values().stream()
                .filter(r -> projectId == null || projectId.trim().isEmpty() || projectId.equalsIgnoreCase(r.getProjectId()))
                .collect(Collectors.toList());
    }

    public Repository getRepositoryById(String id) {
        return repoMap.get(id);
    }

    public Repository createRepository(Repository repo) {
        if (repo == null || repo.getName() == null || repo.getName().trim().isEmpty()) {
            throw new BusinessException("Tên kho mã nguồn không được để trống!");
        }
        if (repo.getId() == null || repo.getId().trim().isEmpty()) {
            repo.setId("REPO-0" + (repoMap.size() + 1));
        }
        repoMap.put(repo.getId(), repo);
        return repo;
    }

    // ==========================================
    // 4. LỊCH & DEADLINE (EVENTS)
    // ==========================================

    public List<ProjectEvent> getAllEvents(String projectId) {
        return eventMap.values().stream()
                .filter(e -> projectId == null || projectId.trim().isEmpty() || projectId.equalsIgnoreCase(e.getProjectId()))
                .collect(Collectors.toList());
    }

    public ProjectEvent createEvent(EventWrapper wrapper) {
        if (wrapper == null || wrapper.getTitle() == null) {
            throw new BusinessException("Tiêu đề sự kiện không được để trống!");
        }

        String id = wrapper.getId();
        if (id == null || id.trim().isEmpty()) {
            id = "EVT-" + String.format("%02d", eventMap.size() + 1);
        }

        ProjectEvent event = new ProjectEvent(
                id,
                wrapper.getProjectId(),
                wrapper.getTitle(),
                wrapper.getEventDate() != null ? wrapper.getEventDate() : "2026-11-01",
                wrapper.getEventType() != null ? wrapper.getEventType() : "DEADLINE",
                wrapper.getLocation()
        );

        eventMap.put(event.getId(), event);
        return event;
    }

    public boolean deleteEvent(String id) {
        return eventMap.remove(id) != null;
    }

    // ==========================================
    // 5. TRAO ĐỔI NHÓM (CHAT)
    // ==========================================

    public List<ChatMessageItem> getChatMessages(String projectId) {
        List<ChatMessageItem> list = chatMap.get(projectId);
        return list != null ? new ArrayList<>(list) : Collections.emptyList();
    }

    public ChatMessageItem sendChatMessage(ChatMessageWrapper wrapper, String username, String fullName, String role) {
        if (wrapper == null || wrapper.getContent() == null || wrapper.getContent().trim().isEmpty()) {
            throw new BusinessException("Nội dung tin nhắn không được để trống!");
        }

        String pid = wrapper.getProjectId() != null ? wrapper.getProjectId() : "PRJ-01";
        List<ChatMessageItem> list = chatMap.computeIfAbsent(pid, k -> new ArrayList<>());

        String id = "MSG-" + (list.size() + 1);
        ChatMessageItem msg = new ChatMessageItem(
                id,
                pid,
                username != null ? username : "anonymous",
                fullName != null ? fullName : username,
                role != null ? role : "MEMBER",
                wrapper.getContent()
        );

        list.add(msg);
        return msg;
    }
}
