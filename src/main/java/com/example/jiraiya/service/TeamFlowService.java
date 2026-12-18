package com.example.jiraiya.service;

import com.example.jiraiya.entity.*;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.wrapper.*;
import jakarta.annotation.PostConstruct;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetails;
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

    @Autowired(required = false)
    private NotificationService notificationService;

    @Autowired(required = false)
    private EmailService emailService;

    @Autowired(required = false)
    private CustomUserDetailsService customUserDetailsService;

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
                    loadDataFromDatabase();
                    // Không tự động xóa dự án khi restart server; chỉ nạp lại toàn bộ dự án đang lưu trong MySQL.
                    logger.info("TeamFlow database has {} existing projects. Loading from MySQL DB without deleting on restart.", projectCount);
                    return;
                }
            } catch (Exception ex) {
                logger.warn("Could not query DB for existing projects, falling back to seed creation: {}", ex.getMessage());
            }
        }

        if (projectMap.isEmpty()) {
            logger.info("Initializing TeamFlow default sample data (3 academic projects, 5 members each)...");

            // 1. Dự án 1: PRJ-01 - BGO (Môn Điện toán đám mây) - Nhóm 5 người, User là Nhóm trưởng
            Project p1 = new Project(
                    "PRJ-01",
                    "BGO – Board Games Online",
                    "CLD301",
                    "Điện toán đám mây",
                    "Nền tảng Board Games Online đa người chơi (Caro, Cờ Cá Ngựa, Gem Kingdom, Cờ Tỷ Phú, Undercover) triển khai Docker & Kubernetes, backend Flask + Socket.IO.",
                    "IN_PROGRESS",
                    68,
                    "student",
                    "Thái Hoàng Nguyễn",
                    "gv.cloud@vju.ac.vn",
                    "2026-09-10",
                    "2026-12-20"
            );
            projectMap.put(p1.getId(), p1);
            persistToDb(p1);

            List<ProjectMember> m1 = new ArrayList<>();
            ProjectMember pm1 = new ProjectMember("MBR-101", "PRJ-01", "student", "Thái Hoàng Nguyễn", "SV20260001", "LEADER");
            ProjectMember pm2 = new ProjectMember("MBR-102", "PRJ-01", "minhhuy", "Trần Minh Huy", "SV20260002", "MEMBER");
            ProjectMember pm3 = new ProjectMember("MBR-103", "PRJ-01", "thuha", "Lê Thu Hà", "SV20260003", "MEMBER");
            ProjectMember pm4 = new ProjectMember("MBR-104", "PRJ-01", "hoangnam", "Lê Hoàng Nam", "SV20260004", "MEMBER");
            ProjectMember pm5 = new ProjectMember("MBR-105", "PRJ-01", "thuyduong", "Phạm Thùy Dương", "SV20260005", "MEMBER");
            Collections.addAll(m1, pm1, pm2, pm3, pm4, pm5);
            memberMap.put(p1.getId(), m1);
            m1.forEach(this::persistToDb);

            Sprint sp1 = new Sprint("SPR-01", "PRJ-01", "Sprint 1", "Khởi tạo Flask + Socket.IO, Lobby và game Cờ Caro / Cờ Cá Ngựa", "2026-10-01", "2026-10-18", "COMPLETED", 1);
            Sprint sp2 = new Sprint("SPR-02", "PRJ-01", "Sprint 2", "Hoàn thiện Gem Kingdom, Cờ Tỷ Phú và đóng gói Docker / Kubernetes", "2026-10-19", "2026-11-15", "ACTIVE", 2);
            Sprint sp3 = new Sprint("SPR-03", "PRJ-01", "Sprint 3", "Game Undercover, tối ưu Auto-scaling & kiểm thử nghiệm thu", "2026-11-16", "2026-12-05", "FUTURE", 3);
            sprintMap.put(sp1.getId(), sp1);
            sprintMap.put(sp2.getId(), sp2);
            sprintMap.put(sp3.getId(), sp3);
            persistToDb(sp1);
            persistToDb(sp2);
            persistToDb(sp3);

            Repository r1 = new Repository("REPO-01", "PRJ-01", "bgo-cloud-platform", "Flask + Socket.IO Server, Docker & Kubernetes Manifests", "PRIVATE", "Python", "main", "https://github.com/Thaihoang2006/bgo-cloud-platform.git", "GITHUB");
            Repository r2 = new Repository("REPO-02", "PRJ-01", "bgo-frontend-sunset", "Giao diện Lobby & 5 Bàn chơi Sunset Glassmorphism", "PRIVATE", "JavaScript", "main", "https://github.com/Thaihoang2006/bgo-frontend-sunset.git", "GITHUB");
            repoMap.put(r1.getId(), r1);
            repoMap.put(r2.getId(), r2);
            persistToDb(r1);
            persistToDb(r2);

            TaskItem tEpic = new TaskItem("TSK-100", "PRJ-01", "Hạ tầng Cloud Kubernetes & WebSocket Đa người chơi",
                    "Epic tổng hợp Docker containerization, Kubernetes Deployment/Service, Health Check và phòng chơi Socket.IO.", "Thái Hoàng Nguyễn", "Thái Hoàng Nguyễn", "2026-12-05", "HIGH", "DOING");
            tEpic.setIssueKey("BGO-100");
            tEpic.setIssueType("EPIC");
            tEpic.setStoryPoints(21);
            taskMap.put(tEpic.getId(), tEpic);
            persistToDb(tEpic);

            TaskItem t1 = new TaskItem("TSK-101", "PRJ-01", "Thiết kế Kubernetes Deployment, Service & /health check",
                    "Viết manifest k8s/bgo-k8s.yaml cho cụm Pod Flask-SocketIO và kiểm thử rolling update.", "Thái Hoàng Nguyễn", "Thái Hoàng Nguyễn", "2026-10-25", "HIGH", "DONE");
            t1.setIssueKey("BGO-101");
            t1.setIssueType("TASK");
            t1.setStoryPoints(5);
            t1.setSprintId("SPR-02");
            t1.setEpicKey("BGO-100");
            t1.setResolution("DONE");

            TaskItem t2 = new TaskItem("TSK-102", "PRJ-01", "Đồng bộ WebSocket bàn chơi Cờ Tỷ Phú (Property Tycoon)",
                    "Xử lý tung xúc xắc, mua ô đất, tính tiền thuê và phát broadcast room Socket.IO.", "Trần Minh Huy", "Thái Hoàng Nguyễn", "2026-11-05", "URGENT", "DOING");
            t2.setIssueKey("BGO-102");
            t2.setIssueType("STORY");
            t2.setStoryPoints(8);
            t2.setSprintId("SPR-02");
            t2.setEpicKey("BGO-100");

            TaskItem t3 = new TaskItem("TSK-103", "PRJ-01", "Xây dựng logic Gem Kingdom (Splendor) & kho đá quý",
                    "Cài đặt kiểm tra ngân hàng gem, đặt thẻ phát triển và kích hoạt quý tộc.", "Lê Thu Hà", "Thái Hoàng Nguyễn", "2026-11-08", "HIGH", "IN_REVIEW");
            t3.setIssueKey("BGO-103");
            t3.setIssueType("STORY");
            t3.setStoryPoints(5);
            t3.setSprintId("SPR-02");
            t3.setEpicKey("BGO-100");

            TaskItem t4Bug = new TaskItem("TSK-104", "PRJ-01", "Sửa lỗi mất đồng bộ khi người chơi reconnect vào phòng Caro",
                    "Khôi phục state bàn cờ 15x15 và lượt đánh khi Socket.IO tái kết nối trên Pod khác.", "Lê Hoàng Nam", "Thái Hoàng Nguyễn", "2026-11-04", "URGENT", "TESTING");
            t4Bug.setIssueKey("BGO-104");
            t4Bug.setIssueType("BUG");
            t4Bug.setStoryPoints(3);
            t4Bug.setSprintId("SPR-02");
            t4Bug.setEpicKey("BGO-100");

            TaskItem t5 = new TaskItem("TSK-105", "PRJ-01", "Tối ưu Dockerfile Multi-stage & Docker Compose MySQL",
                    "Giảm kích thước image Python Flask xuống dưới 180MB và cấu hình biến môi trường DB.", "Phạm Thùy Dương", "Thái Hoàng Nguyễn", "2026-11-12", "MEDIUM", "TODO");
            t5.setIssueKey("BGO-105");
            t5.setIssueType("TASK");
            t5.setStoryPoints(3);
            t5.setSprintId("SPR-02");
            t5.setEpicKey("BGO-100");

            TaskItem t6 = new TaskItem("TSK-106", "PRJ-01", "Xây dựng chế độ Undercover (Bỏ phiếu & vai trò ẩn)",
                    "Phân phát từ khóa bí mật theo lượt và đếm phiếu loại người chơi theo thời gian thực.", "Lê Hoàng Nam", "Thái Hoàng Nguyễn", "2026-11-28", "MEDIUM", "TODO");
            t6.setIssueKey("BGO-106");
            t6.setIssueType("STORY");
            t6.setStoryPoints(5);
            t6.setSprintId("SPR-03");
            t6.setEpicKey("BGO-100");

            TaskItem t7 = new TaskItem("TSK-107", "PRJ-01", "Cấu hình Horizontal Pod Autoscaler (HPA) cho Kubernetes",
                    "Tự động mở rộng Pod khi CPU vượt 70% trong giờ cao điểm nhiều phòng chơi.", "Thái Hoàng Nguyễn", "Thái Hoàng Nguyễn", "2026-12-02", "HIGH", "TODO");
            t7.setIssueKey("BGO-107");
            t7.setIssueType("TASK");
            t7.setStoryPoints(5);
            t7.setSprintId("SPR-03");
            t7.setEpicKey("BGO-100");

            TaskItem t8 = new TaskItem("TSK-108", "PRJ-01", "Sửa lỗi hiển thị điểm thẻ trên giao diện mobile Sunset",
                    "Thẻ bài Gem Kingdom bị tràn viền ở màn hình nhỏ < 390px; cần chỉnh lại grid responsive.", "Lê Hoàng Nam", "Lê Thu Hà", "2026-11-09", "MEDIUM", "REWORK");
            t8.setIssueKey("BGO-108");
            t8.setIssueType("BUG");
            t8.setStoryPoints(2);
            t8.setSprintId("SPR-02");
            t8.setEpicKey("BGO-100");

            for (TaskItem ti : Arrays.asList(t1, t2, t3, t4Bug, t5, t6, t7, t8)) {
                taskMap.put(ti.getId(), ti);
                persistToDb(ti);
            }

            // 2. Dự án 2: PRJ-02 - Hệ thống Gợi ý Chơi cờ AI (Môn Trí tuệ nhân tạo) - Nhóm 5 người
            Project p2 = new Project(
                    "PRJ-02",
                    "Hệ thống Gợi ý Chơi cờ AI",
                    "AI3201",
                    "Trí tuệ nhân tạo",
                    "Hệ thống phân tích thế cờ và gợi ý nước đi tối ưu cho Cờ Vua & Cờ Caro bằng Minimax, Alpha-Beta Pruning và Monte Carlo Tree Search.",
                    "IN_PROGRESS",
                    55,
                    "minhhuy",
                    "Trần Minh Huy",
                    "gv.ai@vju.ac.vn",
                    "2026-09-15",
                    "2026-12-15"
            );
            projectMap.put(p2.getId(), p2);
            persistToDb(p2);

            List<ProjectMember> m2 = new ArrayList<>();
            ProjectMember pm21 = new ProjectMember("MBR-201", "PRJ-02", "minhhuy", "Trần Minh Huy", "SV20260002", "LEADER");
            ProjectMember pm22 = new ProjectMember("MBR-202", "PRJ-02", "student", "Thái Hoàng Nguyễn", "SV20260001", "MEMBER");
            ProjectMember pm23 = new ProjectMember("MBR-203", "PRJ-02", "khanhlinh", "Nguyễn Khánh Linh", "SV20260006", "MEMBER");
            ProjectMember pm24 = new ProjectMember("MBR-204", "PRJ-02", "quangminh", "Phạm Quang Minh", "SV20260007", "MEMBER");
            ProjectMember pm25 = new ProjectMember("MBR-205", "PRJ-02", "anhkhoa", "Đỗ Anh Khoa", "SV20260008", "MEMBER");
            Collections.addAll(m2, pm21, pm22, pm23, pm24, pm25);
            memberMap.put(p2.getId(), m2);
            m2.forEach(this::persistToDb);

            Sprint sp4 = new Sprint("SPR-04", "PRJ-02", "Sprint 1", "Biểu diễn bàn cờ, sinh nước đi hợp lệ và Heuristic cơ bản", "2026-10-01", "2026-10-18", "COMPLETED", 1);
            Sprint sp5 = new Sprint("SPR-05", "PRJ-02", "Sprint 2", "Tối ưu Minimax Alpha-Beta & API gợi ý Top-3 nước đi", "2026-10-19", "2026-11-15", "ACTIVE", 2);
            Sprint sp6 = new Sprint("SPR-06", "PRJ-02", "Sprint 3", "Đánh giá độ chính xác ELO và trực quan hóa cây tìm kiếm", "2026-11-16", "2026-12-10", "FUTURE", 3);
            sprintMap.put(sp4.getId(), sp4);
            sprintMap.put(sp5.getId(), sp5);
            sprintMap.put(sp6.getId(), sp6);
            persistToDb(sp4);
            persistToDb(sp5);
            persistToDb(sp6);

            Repository r3 = new Repository("REPO-03", "PRJ-02", "chess-ai-recommender", "Engine Minimax Alpha-Beta, MCTS & Giao diện bàn cờ phân tích", "PRIVATE", "Python", "main", "https://github.com/Thaihoang2006/chess-ai-recommender.git", "GITHUB");
            repoMap.put(r3.getId(), r3);
            persistToDb(r3);

            TaskItem t201 = new TaskItem("TSK-201", "PRJ-02", "Cài đặt thuật toán Minimax cắt tỉa Alpha-Beta độ sâu 5",
                    "Tối ưu thứ tự xét nước đi (Move Ordering) để giảm 60% số node duyệt.", "Thái Hoàng Nguyễn", "Trần Minh Huy", "2026-11-05", "HIGH", "DOING");
            t201.setIssueKey("AI-201");
            t201.setIssueType("STORY");
            t201.setStoryPoints(8);
            t201.setSprintId("SPR-05");

            TaskItem t202 = new TaskItem("TSK-202", "PRJ-02", "Xây dựng hàm Heuristic đánh giá thế cờ & kiểm soát trung tâm",
                    "Tính điểm vật chất, độ an toàn vua và cấu trúc tốt trên bàn cờ.", "Nguyễn Khánh Linh", "Trần Minh Huy", "2026-11-07", "HIGH", "IN_REVIEW");
            t202.setIssueKey("AI-202");
            t202.setIssueType("TASK");
            t202.setStoryPoints(5);
            t202.setSprintId("SPR-05");

            TaskItem t203 = new TaskItem("TSK-203", "PRJ-02", "API trả về Top 3 nước đi gợi ý kèm điểm đánh giá",
                    "Endpoint REST trả về tọa độ nguồn-đích, điểm số và lời giải thích chiến thuật.", "Phạm Quang Minh", "Trần Minh Huy", "2026-11-10", "MEDIUM", "TESTING");
            t203.setIssueKey("AI-203");
            t203.setIssueType("TASK");
            t203.setStoryPoints(3);
            t203.setSprintId("SPR-05");

            TaskItem t204 = new TaskItem("TSK-204", "PRJ-02", "Khởi tạo bộ sinh nước đi hợp lệ & kiểm tra chiếu hết",
                    "Hỗ trợ nhập thành, bắt tốt qua đường và phong cấp.", "Trần Minh Huy", "Trần Minh Huy", "2026-10-16", "HIGH", "DONE");
            t204.setIssueKey("AI-204");
            t204.setIssueType("STORY");
            t204.setStoryPoints(5);
            t204.setSprintId("SPR-04");
            t204.setResolution("DONE");

            for (TaskItem ti : Arrays.asList(t201, t202, t203, t204)) {
                taskMap.put(ti.getId(), ti);
                persistToDb(ti);
            }

            // 3. Dự án 3: PRJ-03 - Hệ thống Quản lý Sách (Môn Lập trình nâng cao) - Nhóm 5 người
            Project p3 = new Project(
                    "PRJ-03",
                    "Hệ thống Quản lý Sách",
                    "ADV2104",
                    "Lập trình nâng cao",
                    "Phần mềm quản lý kho sách, tác giả, độc giả và phiếu mượn trả theo kiến trúc 3 tầng chuẩn OOP (Entity - DAL - BUS - GUI).",
                    "IN_PROGRESS",
                    48,
                    "thuha",
                    "Lê Thu Hà",
                    "gv.oop@vju.ac.vn",
                    "2026-09-20",
                    "2026-12-18"
            );
            projectMap.put(p3.getId(), p3);
            persistToDb(p3);

            List<ProjectMember> m3 = new ArrayList<>();
            ProjectMember pm31 = new ProjectMember("MBR-301", "PRJ-03", "thuha", "Lê Thu Hà", "SV20260003", "LEADER");
            ProjectMember pm32 = new ProjectMember("MBR-302", "PRJ-03", "student", "Thái Hoàng Nguyễn", "SV20260001", "MEMBER");
            ProjectMember pm33 = new ProjectMember("MBR-303", "PRJ-03", "hoangnam", "Lê Hoàng Nam", "SV20260004", "MEMBER");
            ProjectMember pm34 = new ProjectMember("MBR-304", "PRJ-03", "baoanh", "Vũ Bảo Anh", "SV20260009", "MEMBER");
            ProjectMember pm35 = new ProjectMember("MBR-305", "PRJ-03", "tuankiet", "Đặng Tuấn Kiệt", "SV20260010", "MEMBER");
            Collections.addAll(m3, pm31, pm32, pm33, pm34, pm35);
            memberMap.put(p3.getId(), m3);
            m3.forEach(this::persistToDb);

            Sprint sp7 = new Sprint("SPR-07", "PRJ-03", "Sprint 1", "Thiết kế lớp OOP, cấu trúc dữ liệu & đọc ghi file/DB", "2026-10-01", "2026-10-18", "COMPLETED", 1);
            Sprint sp8 = new Sprint("SPR-08", "PRJ-03", "Sprint 2", "CRUD Sách, tìm kiếm đa tiêu chí và luồng mượn trả", "2026-10-19", "2026-11-15", "ACTIVE", 2);
            Sprint sp9 = new Sprint("SPR-09", "PRJ-03", "Sprint 3", "Thống kê sách quá hạn, xuất báo cáo CSV & Unit Test", "2026-11-16", "2026-12-10", "FUTURE", 3);
            sprintMap.put(sp7.getId(), sp7);
            sprintMap.put(sp8.getId(), sp8);
            sprintMap.put(sp9.getId(), sp9);
            persistToDb(sp7);
            persistToDb(sp8);
            persistToDb(sp9);

            Repository r4 = new Repository("REPO-04", "PRJ-03", "book-management-oop", "Hệ thống Quản lý Sách đa tầng OOP + JDBC/MySQL", "PRIVATE", "Java", "main", "https://github.com/Thaihoang2006/book-management-oop.git", "GITHUB");
            repoMap.put(r4.getId(), r4);
            persistToDb(r4);

            TaskItem t301 = new TaskItem("TSK-301", "PRJ-03", "Xây dựng module CRUD Sách, Thể loại và Kiểm tra ISBN",
                    "Áp dụng Pattern Repository và kiểm tra dữ liệu đầu vào bằng Exception riêng.", "Thái Hoàng Nguyễn", "Lê Thu Hà", "2026-11-06", "HIGH", "DOING");
            t301.setIssueKey("BK-301");
            t301.setIssueType("STORY");
            t301.setStoryPoints(5);
            t301.setSprintId("SPR-08");

            TaskItem t302 = new TaskItem("TSK-302", "PRJ-03", "Nghiệp vụ Mượn - Trả sách và tính phí phạt quá hạn",
                    "Kiểm tra tồn kho sách, cập nhật số lượng và tính tiền phạt theo số ngày trễ.", "Vũ Bảo Anh", "Lê Thu Hà", "2026-11-08", "HIGH", "IN_REVIEW");
            t302.setIssueKey("BK-302");
            t302.setIssueType("STORY");
            t302.setStoryPoints(5);
            t302.setSprintId("SPR-08");

            TaskItem t303 = new TaskItem("TSK-303", "PRJ-03", "Sửa lỗi tìm kiếm tiếng Việt có dấu theo tên tác giả",
                    "Chuẩn hóa Unicode NFD khi lọc danh sách sách trên giao diện.", "Đặng Tuấn Kiệt", "Lê Thu Hà", "2026-11-09", "MEDIUM", "TESTING");
            t303.setIssueKey("BK-303");
            t303.setIssueType("BUG");
            t303.setStoryPoints(3);
            t303.setSprintId("SPR-08");

            for (TaskItem ti : Arrays.asList(t301, t302, t303)) {
                taskMap.put(ti.getId(), ti);
                persistToDb(ti);
            }

            // Sự kiện / Deadlines
            seedDefaultEventsAndChats();
        }
    }

    private void seedDefaultEventsAndChats() {
        if (eventMap.isEmpty()) {
            eventMap.put("EVT-01", new ProjectEvent("EVT-01", "PRJ-01", "Demo Docker & Kubernetes BGO giữa kỳ", "2026-11-05", "DEADLINE", "Phòng Lab Cloud"));
            eventMap.put("EVT-02", new ProjectEvent("EVT-02", "PRJ-01", "Họp nhóm BGO Review Sprint 2", "2026-11-08", "MEETING", "Google Meet"));
            eventMap.put("EVT-03", new ProjectEvent("EVT-03", "PRJ-02", "Báo cáo tiến độ AI Minimax Alpha-Beta", "2026-11-10", "CLASS", "Giảng đường AI-302"));
            eventMap.put("EVT-04", new ProjectEvent("EVT-04", "PRJ-03", "Kiểm tra giữa kỳ kiến trúc OOP Quản lý Sách", "2026-11-12", "DEADLINE", "Phòng máy B1-204"));
        }
        if (chatMap.isEmpty()) {
            List<ChatMessageItem> c1 = new ArrayList<>();
            c1.add(new ChatMessageItem("MSG-01", "PRJ-01", "student", "Thái Hoàng Nguyễn", "LEADER", "Mọi người kiểm tra lại manifest k8s/bgo-k8s.yaml và test /health trước khi demo nhé!"));
            c1.add(new ChatMessageItem("MSG-02", "PRJ-01", "minhhuy", "Trần Minh Huy", "MEMBER", "Mình đang test Socket.IO phòng Cờ Tỷ Phú 4 người, chiều nay đẩy PR lên để trưởng nhóm duyệt Camunda."));
            chatMap.put("PRJ-01", c1);

            List<ChatMessageItem> c2 = new ArrayList<>();
            c2.add(new ChatMessageItem("MSG-03", "PRJ-02", "minhhuy", "Trần Minh Huy", "LEADER", "Nhóm AI chú ý benchmark thời gian tìm nước đi dưới 1.2s ở depth 5 nhé."));
            chatMap.put("PRJ-02", c2);

            List<ChatMessageItem> c3 = new ArrayList<>();
            c3.add(new ChatMessageItem("MSG-04", "PRJ-03", "thuha", "Lê Thu Hà", "LEADER", "Mình vừa tách xong tầng BUS và DAL, mọi người review luồng mượn trả sách giúp mình."));
            chatMap.put("PRJ-03", c3);
        }
    }

    /**
     * Cấp quyền truy cập tự động cho người dùng đăng nhập qua Google OAuth2:
     * - Nhóm trưởng (LEADER) của dự án BGO (PRJ-01)
     * - Thành viên (MEMBER) của PRJ-02 và PRJ-03
     */
    public void ensureGoogleUserAccess(String email, String displayName) {
        if (email == null || email.trim().isEmpty()) return;
        String cleanEmail = email.trim();
        String cleanName = (displayName != null && !displayName.trim().isEmpty()) ? displayName.trim() : cleanEmail.split("@")[0];

        ensureUserInProject("PRJ-01", cleanEmail, cleanName, "LEADER");
        ensureUserInProject("PRJ-02", cleanEmail, cleanName, "MEMBER");
        ensureUserInProject("PRJ-03", cleanEmail, cleanName, "MEMBER");
    }

    private void ensureUserInProject(String projectId, String email, String fullName, String roleInGroup) {
        if (!projectMap.containsKey(projectId)) return;
        List<ProjectMember> members = memberMap.computeIfAbsent(projectId, k -> new ArrayList<>());
        boolean exists = members.stream().anyMatch(m -> m.getUsername() != null && m.getUsername().equalsIgnoreCase(email));
        if (!exists) {
            String mbrId = "MBR-GG-" + Math.abs((projectId + ":" + email.toLowerCase()).hashCode() % 1000000);
            ProjectMember pm = new ProjectMember(mbrId, projectId, email, fullName, "GG-" + Math.abs(email.hashCode() % 10000), roleInGroup);
            members.add(pm);
            persistToDb(pm);
        }
    }

    private boolean existsInDb(Class<?> entityClass, String id) {
        if (entityManager == null || id == null) return false;
        try {
            return entityManager.find(entityClass, id) != null;
        } catch (Exception ex) {
            return false;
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

    private void mergeToDb(Object entity) {
        if (entityManager != null && entity != null) {
            try {
                entityManager.merge(entity);
            } catch (Exception ex) {
                logger.warn("Could not merge entity to DB: {}", ex.getMessage());
            }
        }
    }

    /**
     * Nạp toàn bộ dữ liệu dự án, thành viên, chu kỳ, công việc, tài nguyên và chat từ MySQL vào bộ nhớ đệm.
     */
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

            List<ChatMessageItem> dbChats = entityManager.createQuery("SELECT c FROM ChatMessageItem c ORDER BY c.sentAt ASC", ChatMessageItem.class).getResultList();
            chatMap.clear();
            for (ChatMessageItem cm : dbChats) {
                chatMap.computeIfAbsent(cm.getProjectId(), k -> new ArrayList<>()).add(cm);
            }

            seedDefaultEventsAndChats();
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

    /**
     * Lấy danh sách dự án mà người dùng có quyền truy cập.
     * - ADMIN / LECTURER xem toàn bộ dự án.
     * - STUDENT chỉ xem dự án mình làm Chủ dự án hoặc đã đồng ý tham gia (status != PENDING).
     */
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
                        return members.stream()
                                .anyMatch(m -> m.getUsername() != null
                                        && m.getUsername().equalsIgnoreCase(u)
                                        && !"PENDING".equalsIgnoreCase(m.getStatus()));
                    }
                    return false;
                })
                .collect(Collectors.toList());
    }

    public Project getProjectById(String id) {
        if (id == null) return null;
        return projectMap.get(id);
    }

    private String normalizeProjectNameKey(String name) {
        if (name == null) {
            return "";
        }
        return name.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }

    private void validateUniqueProjectName(String rawName, String excludeProjectId) {
        String candidate = normalizeProjectNameKey(rawName);
        if (candidate.isEmpty()) {
            return;
        }
        for (Project other : projectMap.values()) {
            if (excludeProjectId != null && excludeProjectId.equals(other.getId())) {
                continue;
            }
            if (candidate.equals(normalizeProjectNameKey(other.getName()))) {
                throw new BusinessException("Tên dự án '" + rawName.trim() + "' đã tồn tại! Vui lòng đặt tên khác.");
            }
        }
    }

    public Project createProject(ProjectWrapper wrapper, String currentUsername, String currentFullName) {
        if (wrapper == null || wrapper.getName() == null || wrapper.getName().trim().isEmpty()) {
            throw new BusinessException("Tên dự án không được để trống!");
        }
        validateUniqueProjectName(wrapper.getName(), null);

        String id = wrapper.getId();
        if (id == null || id.trim().isEmpty()) {
            int seq = projectMap.size() + 1;
            while (projectMap.containsKey("PRJ-" + String.format("%02d", seq))) {
                seq++;
            }
            id = "PRJ-" + String.format("%02d", seq);
        }

        String rawLeaderUser = wrapper.getLeaderUsername();
        String leaderUser = (rawLeaderUser != null && !rawLeaderUser.trim().isEmpty() && !rawLeaderUser.contains("%40"))
                ? rawLeaderUser.trim()
                : currentUsername;
        String leaderName = wrapper.getLeaderName() != null && !wrapper.getLeaderName().trim().isEmpty()
                ? wrapper.getLeaderName().trim()
                : currentFullName;

        Authentication projectAuth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(projectAuth) && wrapper.getDueDate() != null && !wrapper.getDueDate().trim().isEmpty()) {
            validateDueDateNotPast(wrapper.getDueDate(), "Hạn hoàn thành dự án");
        }
        String defaultProjStart = java.time.LocalDate.now().toString();
        String defaultProjDue = java.time.LocalDate.now().plusDays(30).toString();

        Project project = new Project(
                id,
                wrapper.getName().trim(),
                wrapper.getCode() != null ? wrapper.getCode() : "HP2026",
                wrapper.getCourseName() != null ? wrapper.getCourseName() : "Đồ án chuyên ngành",
                wrapper.getDescription(),
                wrapper.getStatus() != null ? wrapper.getStatus() : "PLANNING",
                wrapper.getProgress() != null ? wrapper.getProgress() : 0,
                leaderUser,
                leaderName,
                wrapper.getLecturerEmail(),
                wrapper.getStartDate() != null ? wrapper.getStartDate() : defaultProjStart,
                wrapper.getDueDate() != null ? wrapper.getDueDate() : defaultProjDue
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

        if (wrapper.getName() != null) {
            if (wrapper.getName().trim().isEmpty()) {
                throw new BusinessException("Tên dự án không được để trống!");
            }
            validateUniqueProjectName(wrapper.getName(), existing.getId());
            existing.setName(wrapper.getName().trim());
        }
        if (wrapper.getCode() != null) existing.setCode(wrapper.getCode());
        if (wrapper.getCourseName() != null) existing.setCourseName(wrapper.getCourseName());
        if (wrapper.getDescription() != null) existing.setDescription(wrapper.getDescription());
        if (wrapper.getStatus() != null) existing.setStatus(wrapper.getStatus());
        if (wrapper.getProgress() != null) existing.setProgress(wrapper.getProgress());
        if (wrapper.getLecturerEmail() != null) existing.setLecturerEmail(wrapper.getLecturerEmail());
        Authentication projectUpdateAuth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(projectUpdateAuth) && wrapper.getDueDate() != null && !wrapper.getDueDate().trim().isEmpty()) {
            validateDueDateNotPast(wrapper.getDueDate(), "Hạn hoàn thành dự án");
        }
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
        sprintMap.values().removeIf(s -> id.equals(s.getProjectId()));
        repoMap.values().removeIf(r -> id.equals(r.getProjectId()));
        taskMap.values().removeIf(t -> id.equals(t.getProjectId()));
        eventMap.values().removeIf(e -> id.equals(e.getProjectId()));
        chatMap.remove(id);

        if (entityManager != null) {
            try {
                entityManager.createQuery("DELETE FROM TaskItem t WHERE t.projectId = :pid").setParameter("pid", id).executeUpdate();
                entityManager.createQuery("DELETE FROM Sprint s WHERE s.projectId = :pid").setParameter("pid", id).executeUpdate();
                entityManager.createQuery("DELETE FROM Repository r WHERE r.projectId = :pid").setParameter("pid", id).executeUpdate();
                entityManager.createQuery("DELETE FROM ProjectMember m WHERE m.projectId = :pid").setParameter("pid", id).executeUpdate();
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

    /**
     * Kiểm tra một username có phải tài khoản đăng nhập bằng Google OAuth2 hay không.
     */
    private boolean isGoogleAccountUsername(String username) {
        if (username == null || username.trim().isEmpty()) {
            return false;
        }
        if (customUserDetailsService != null) {
            return customUserDetailsService.isGoogleAccount(username);
        }
        if (entityManager != null) {
            try {
                AuthAccount account = entityManager.find(AuthAccount.class, username.trim().toLowerCase());
                if (account != null) {
                    return CustomUserDetailsService.GOOGLE_OAUTH2_PASSWORD_HASH.equals(account.getPasswordHash())
                            || "Google User".equalsIgnoreCase(account.getDepartment());
                }
            } catch (Exception ex) {
                logger.warn("Could not inspect auth account '{}': {}", username, ex.getMessage());
            }
        }
        return false;
    }

    /**
     * Dự án gắn với tài khoản Google OAuth2 (chủ dự án hoặc thành viên dùng Google)
     * được bảo vệ khỏi mọi cơ chế dọn dẹp tự động, chỉ bị xóa khi người dùng chủ động nhấn Xóa.
     */
    public boolean isGoogleProject(String projectId) {
        Project project = projectMap.get(projectId);
        if (project == null) {
            return false;
        }
        if (isGoogleAccountUsername(project.getLeaderUsername())) {
            return true;
        }
        List<ProjectMember> members = memberMap.getOrDefault(projectId, Collections.emptyList());
        for (ProjectMember member : members) {
            if (isGoogleAccountUsername(member.getUsername())) {
                return true;
            }
            if (member.getStudentId() != null && member.getStudentId().startsWith("GG-")) {
                return true;
            }
        }
        return false;
    }

    /**
     * Dọn dẹp riêng các dự án của tài khoản cục bộ / JWT; tuyệt đối giữ nguyên mọi dự án dùng tài khoản Google.
     */
    public int purgeNonGoogleProjects() {
        int deletedCount = 0;
        for (String projectId : new ArrayList<>(projectMap.keySet())) {
            if (isGoogleProject(projectId)) {
                continue;
            }
            if (deleteProject(projectId)) {
                deletedCount++;
            }
        }
        return deletedCount;
    }

    // ==========================================
    // 2. THÀNH VIÊN & PHÂN QUYỀN NHÓM (MEMBERS)
    // ==========================================

    private boolean isHttpRequest(Authentication auth) {
        return auth != null && auth.isAuthenticated() && auth.getDetails() instanceof WebAuthenticationDetails;
    }

    private boolean isAdminAuth(Authentication auth) {
        if (auth == null) return false;
        for (GrantedAuthority ga : auth.getAuthorities()) {
            if ("ROLE_ADMIN".equals(ga.getAuthority())) {
                return true;
            }
        }
        return false;
    }

    private boolean isProjectLeaderUser(String projectId, String username) {
        if (projectId == null || username == null || username.trim().isEmpty()) return false;
        String cleanUser = username.trim();
        Project proj = projectMap.get(projectId);
        if (proj != null && proj.getLeaderUsername() != null && proj.getLeaderUsername().trim().equalsIgnoreCase(cleanUser)) {
            return true;
        }
        List<ProjectMember> members = memberMap.get(projectId);
        if (members != null) {
            for (ProjectMember m : members) {
                if (m.getUsername() != null && m.getUsername().trim().equalsIgnoreCase(cleanUser)
                        && "LEADER".equalsIgnoreCase(m.getRoleInGroup())
                        && !"PENDING".equalsIgnoreCase(m.getStatus())) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean isProjectDeputyUser(String projectId, String username) {
        if (projectId == null || username == null || username.trim().isEmpty()) return false;
        String cleanUser = username.trim();
        List<ProjectMember> members = memberMap.get(projectId);
        if (members != null) {
            for (ProjectMember m : members) {
                if (m.getUsername() != null && m.getUsername().trim().equalsIgnoreCase(cleanUser)
                        && "DEPUTY".equalsIgnoreCase(m.getRoleInGroup())
                        && !"PENDING".equalsIgnoreCase(m.getStatus())) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean isProjectManagerAuth(String projectId, Authentication auth) {
        if (auth == null) return false;
        if (isAdminAuth(auth)) return true;
        String username = auth.getName();
        return isProjectLeaderUser(projectId, username) || isProjectDeputyUser(projectId, username);
    }

    private String safeTrim(String val) {
        return val == null ? "" : val.trim();
    }

    private boolean sameText(String a, String b) {
        return safeTrim(a).equals(safeTrim(b));
    }

    public List<ProjectMember> getMembersByProjectId(String projectId) {
        List<ProjectMember> list = memberMap.get(projectId);
        return list != null ? new ArrayList<>(list) : Collections.emptyList();
    }

    /**
     * Thêm hoặc mời thành viên mới vào dự án (chỉ Chủ dự án/Phó dự án).
     * Tự tra cứu họ tên từ tài khoản đã đăng ký, gán trạng thái PENDING nếu là lời mời qua HTTP, đồng thời gửi thông báo & email.
     */
    public ProjectMember addMember(String projectId, MemberWrapper wrapper) {
        if (wrapper == null || wrapper.getUsername() == null || wrapper.getUsername().trim().isEmpty()) {
            throw new BusinessException("Tài khoản thành viên không hợp lệ!");
        }
        String cleanUsername = wrapper.getUsername().trim();

        String requestedRole = wrapper.getRoleInGroup() != null && !wrapper.getRoleInGroup().trim().isEmpty()
                ? wrapper.getRoleInGroup().trim().toUpperCase()
                : "MEMBER";
        if (!"LEADER".equals(requestedRole) && !"DEPUTY".equals(requestedRole) && !"MEMBER".equals(requestedRole)) {
            requestedRole = "MEMBER";
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(auth) && !isAdminAuth(auth) && !isProjectLeaderUser(projectId, auth.getName())) {
            if (!isProjectDeputyUser(projectId, auth.getName())) {
                throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền mời thành viên!");
            }
            if (!"MEMBER".equals(requestedRole)) {
                throw new BusinessException("Phó dự án chỉ được mời thành viên với vai trò Thành viên!");
            }
        }

        List<ProjectMember> members = memberMap.computeIfAbsent(projectId, k -> new ArrayList<>());
        for (ProjectMember m : members) {
            if (m.getUsername() != null && m.getUsername().trim().equalsIgnoreCase(cleanUsername)) {
                throw new BusinessException("Thành viên này đã có trong nhóm dự án!");
            }
        }

        CustomUserDetailsService.UserInfo resolvedUser = customUserDetailsService != null
                ? customUserDetailsService.findUserInfo(cleanUsername)
                : null;
        String requestedFullName = wrapper.getFullName() != null ? wrapper.getFullName().trim() : "";
        String resolvedFullName = (!requestedFullName.isEmpty() && !requestedFullName.equalsIgnoreCase(cleanUsername))
                ? requestedFullName
                : (resolvedUser != null && resolvedUser.getFullName() != null && !resolvedUser.getFullName().trim().isEmpty()
                        ? resolvedUser.getFullName().trim()
                        : cleanUsername);
        String requestedStudentId = wrapper.getStudentId() != null ? wrapper.getStudentId().trim() : "";
        String resolvedStudentId = !requestedStudentId.isEmpty()
                ? requestedStudentId
                : (resolvedUser != null && resolvedUser.getStudentId() != null && !resolvedUser.getStudentId().trim().isEmpty()
                        ? resolvedUser.getStudentId().trim()
                        : "SV" + (System.currentTimeMillis() % 10000));

        String memberId = "MBR-" + System.currentTimeMillis() + "-" + members.size();
        ProjectMember member = new ProjectMember(
                memberId,
                projectId,
                cleanUsername,
                resolvedFullName,
                resolvedStudentId,
                requestedRole
        );

        String status = wrapper.getStatus() != null && !wrapper.getStatus().trim().isEmpty()
                ? wrapper.getStatus().trim().toUpperCase()
                : "ACTIVE";
        member.setStatus(status);

        members.add(member);
        persistToDb(member);
        if (notificationService != null || emailService != null) {
            Project proj = projectMap.get(projectId);
            String projectName = proj != null && proj.getName() != null ? proj.getName() : projectId;
            boolean isLeaderRole = "LEADER".equalsIgnoreCase(member.getRoleInGroup());
            boolean isDeputyRole = "DEPUTY".equalsIgnoreCase(member.getRoleInGroup());
            String roleVi = isLeaderRole ? "Trưởng nhóm" : (isDeputyRole ? "Phó dự án" : "Thành viên");
            String roleEn = isLeaderRole ? "Team Leader" : (isDeputyRole ? "Deputy Lead" : "Member");
            if (notificationService != null) {
                boolean isPendingInvite = "PENDING".equalsIgnoreCase(status);
                notificationService.createNotification(
                        member.getUsername(),
                        isPendingInvite ? "Lời mời tham gia dự án mới" : "Bạn được thêm vào dự án mới",
                        isPendingInvite ? "New project invitation" : "Added to a new project",
                        isPendingInvite
                                ? "Bạn được mời tham gia dự án \"" + projectName + "\" (" + roleVi + "). Vui lòng Đồng ý hoặc Từ chối."
                                : "Bạn đã được thêm vào dự án \"" + projectName + "\" với vai trò " + roleVi + ".",
                        isPendingInvite
                                ? "You were invited to project \"" + projectName + "\" (" + roleEn + "). Please accept or decline."
                                : "You have been added to project \"" + projectName + "\" as " + roleEn + ".",
                        isPendingInvite ? "info" : "success",
                        projectId,
                        "PROJECT"
                );
            }
            if (emailService != null) {
                emailService.sendProjectInviteEmail(
                        member.getUsername(),
                        member.getFullName(),
                        projectName,
                        roleVi,
                        projectId
                );
            }
        }
        return member;
    }

    /**
     * Thay đổi vai trò thành viên trong dự án (LEADER / DEPUTY / MEMBER).
     * Chặn nâng cấp thành viên PENDING và không cho hạ quyền Chủ dự án hiện tại; đồng thời gửi thông báo cho thành viên.
     */
    public ProjectMember updateMemberRole(String projectId, String memberId, String newRole) {
        List<ProjectMember> members = memberMap.get(projectId);
        if (members == null) {
            throw new BusinessException("Dự án chưa có danh sách thành viên!");
        }
        String normalizedRole = newRole != null ? newRole.trim().toUpperCase() : "";
        if (!"LEADER".equals(normalizedRole) && !"DEPUTY".equals(normalizedRole) && !"MEMBER".equals(normalizedRole)) {
            throw new BusinessException("Vai trò không hợp lệ! Chỉ chấp nhận LEADER, DEPUTY hoặc MEMBER.");
        }

        Project p = projectMap.get(projectId);
        for (ProjectMember m : members) {
            if (m.getId().equals(memberId) || (m.getUsername() != null && m.getUsername().equalsIgnoreCase(memberId))) {
                if ("PENDING".equalsIgnoreCase(m.getStatus()) && ("DEPUTY".equals(normalizedRole) || "LEADER".equals(normalizedRole))) {
                    throw new BusinessException("Thành viên chưa đồng ý tham gia dự án, chưa thể cấp vai trò này!");
                }
                boolean isPrimaryOwner = p != null && p.getLeaderUsername() != null && m.getUsername() != null
                        && p.getLeaderUsername().trim().equalsIgnoreCase(m.getUsername().trim());
                if (isPrimaryOwner && !"LEADER".equals(normalizedRole)) {
                    throw new BusinessException("Không thể hạ vai trò của Chủ dự án hiện tại!");
                }

                String prevRole = m.getRoleInGroup() != null ? m.getRoleInGroup().toUpperCase() : "MEMBER";
                m.setRoleInGroup(normalizedRole);
                mergeToDb(m);

                if ("LEADER".equals(normalizedRole) && p != null) {
                    String oldLeaderUser = p.getLeaderUsername();
                    p.setLeaderUsername(m.getUsername());
                    p.setLeaderName(m.getFullName());
                    mergeToDb(p);
                    if (oldLeaderUser != null && !oldLeaderUser.trim().equalsIgnoreCase(safeTrim(m.getUsername()))) {
                        for (ProjectMember other : members) {
                            if (other != m && other.getUsername() != null
                                    && other.getUsername().trim().equalsIgnoreCase(oldLeaderUser.trim())
                                    && "LEADER".equalsIgnoreCase(other.getRoleInGroup())) {
                                other.setRoleInGroup("MEMBER");
                                mergeToDb(other);
                            }
                        }
                    }
                }

                if (notificationService != null && m.getUsername() != null && !prevRole.equals(normalizedRole)) {
                    String projectName = p != null && p.getName() != null ? p.getName() : projectId;
                    if ("DEPUTY".equals(normalizedRole)) {
                        notificationService.createNotification(
                                m.getUsername(),
                                "Bạn được bổ nhiệm làm Phó dự án",
                                "Appointed as Deputy Lead",
                                "Chủ dự án đã cấp quyền Phó dự án cho bạn trong \"" + projectName + "\".",
                                "You were appointed Deputy Lead in \"" + projectName + "\".",
                                "success",
                                projectId,
                                "PROJECT"
                        );
                    } else if ("DEPUTY".equals(prevRole) && "MEMBER".equals(normalizedRole)) {
                        notificationService.createNotification(
                                m.getUsername(),
                                "Quyền Phó dự án đã được thu hồi",
                                "Deputy Lead role revoked",
                                "Vai trò của bạn trong \"" + projectName + "\" đã chuyển về Thành viên.",
                                "Your role in \"" + projectName + "\" was changed back to Member.",
                                "warning",
                                projectId,
                                "PROJECT"
                        );
                    } else if ("LEADER".equals(normalizedRole)) {
                        notificationService.createNotification(
                                m.getUsername(),
                                "Bạn đã được chuyển quyền Chủ dự án",
                                "Promoted to Project Owner",
                                "Bạn hiện là Chủ dự án của \"" + projectName + "\".",
                                "You are now the Project Owner of \"" + projectName + "\".",
                                "success",
                                projectId,
                                "PROJECT"
                        );
                    }
                }
                return m;
            }
        }
        throw new BusinessException("Không tìm thấy thành viên trong dự án!");
    }

    /**
     * Xóa thành viên khỏi dự án (chặn xóa Chủ dự án và chặn Phó dự án tự xóa Phó dự án khác).
     */
    public boolean removeMember(String projectId, String memberId) {
        List<ProjectMember> members = memberMap.get(projectId);
        if (members == null) return false;

        Optional<ProjectMember> target = members.stream()
                .filter(m -> m.getId().equals(memberId) || m.getUsername().equalsIgnoreCase(memberId))
                .findFirst();
        if (target.isEmpty()) return false;

        ProjectMember memberToRemove = target.get();
        Project p = projectMap.get(projectId);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(auth) && !isAdminAuth(auth)) {
            boolean callerIsLeader = isProjectLeaderUser(projectId, auth.getName());
            boolean callerIsDeputy = isProjectDeputyUser(projectId, auth.getName());
            if (!callerIsLeader && !callerIsDeputy) {
                throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền xóa thành viên!");
            }
            boolean targetIsOwner = p != null && p.getLeaderUsername() != null && memberToRemove.getUsername() != null
                    && p.getLeaderUsername().trim().equalsIgnoreCase(memberToRemove.getUsername().trim());
            String targetRole = memberToRemove.getRoleInGroup() != null ? memberToRemove.getRoleInGroup().toUpperCase() : "MEMBER";
            if (targetIsOwner || "LEADER".equals(targetRole)) {
                throw new BusinessException("Không thể xóa Chủ dự án khỏi nhóm!");
            }
            if (!callerIsLeader && "DEPUTY".equals(targetRole)) {
                throw new BusinessException("Phó dự án không thể xóa Phó dự án khác!");
            }
        }

        members.remove(memberToRemove);
        if (entityManager != null) {
            try {
                ProjectMember managed = entityManager.find(ProjectMember.class, memberToRemove.getId());
                if (managed != null) {
                    entityManager.remove(managed);
                }
            } catch (Exception ex) {
                logger.warn("Could not remove member '{}' from DB: {}", memberToRemove.getId(), ex.getMessage());
            }
        }
        return true;
    }

    /**
     * Lấy danh sách lời mời tham gia dự án đang ở trạng thái PENDING của một tài khoản.
     */
    public List<Map<String, Object>> getPendingInvitationsForUser(String username) {
        if (username == null || username.trim().isEmpty()) {
            return Collections.emptyList();
        }
        String cleanUser = username.trim().toLowerCase();
        List<Map<String, Object>> invites = new ArrayList<>();
        for (Map.Entry<String, List<ProjectMember>> entry : memberMap.entrySet()) {
            String projId = entry.getKey();
            Project proj = projectMap.get(projId);
            for (ProjectMember m : entry.getValue()) {
                if (m.getUsername() != null
                        && m.getUsername().trim().equalsIgnoreCase(cleanUser)
                        && "PENDING".equalsIgnoreCase(m.getStatus())) {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", m.getId());
                    item.put("memberId", m.getId());
                    item.put("projectId", projId);
                    item.put("projectName", proj != null ? proj.getName() : projId);
                    item.put("courseCode", proj != null ? proj.getCode() : "");
                    item.put("courseName", proj != null ? proj.getCourseName() : "");
                    item.put("leaderName", proj != null ? proj.getLeaderName() : "");
                    item.put("leaderUsername", proj != null ? proj.getLeaderUsername() : "");
                    item.put("roleInGroup", m.getRoleInGroup());
                    item.put("status", m.getStatus());
                    invites.add(item);
                }
            }
        }
        return invites;
    }

    /**
     * Thành viên phản hồi lời mời tham gia dự án:
     * - accept = true: kích hoạt trạng thái ACTIVE.
     * - accept = false: gỡ bản ghi PENDING khỏi nhóm.
     * Đồng thời đánh dấu đã đọc thông báo lời mời và báo kết quả về cho Chủ dự án.
     */
    public Map<String, Object> respondToInvitation(String projectId, String memberId, String currentUsername, boolean accept) {
        List<ProjectMember> members = memberMap.get(projectId);
        if (members == null) {
            throw new BusinessException("Không tìm thấy dự án!");
        }
        ProjectMember target = members.stream()
                .filter(m -> m.getId().equals(memberId)
                        || (currentUsername != null && m.getUsername() != null && m.getUsername().trim().equalsIgnoreCase(currentUsername.trim())))
                .findFirst()
                .orElseThrow(() -> new BusinessException("Không tìm thấy lời mời tham gia dự án!"));

        if (currentUsername != null && target.getUsername() != null
                && !target.getUsername().trim().equalsIgnoreCase(currentUsername.trim())) {
            throw new BusinessException("Bạn không có quyền phản hồi lời mời của người khác!");
        }

        Project proj = projectMap.get(projectId);
        String projectName = proj != null && proj.getName() != null ? proj.getName() : projectId;
        String displayName = target.getFullName() != null ? target.getFullName() : target.getUsername();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("projectId", projectId);
        result.put("memberId", target.getId());
        result.put("accepted", accept);

        if (notificationService != null && target.getUsername() != null) {
            notificationService.markTargetRead(target.getUsername(), "PROJECT", projectId);
        }

        if (accept) {
            target.setStatus("ACTIVE");
            mergeToDb(target);
            result.put("status", "ACTIVE");
            if (notificationService != null && proj != null && proj.getLeaderUsername() != null) {
                notificationService.createNotification(
                        proj.getLeaderUsername(),
                        "Thành viên đã đồng ý tham gia dự án",
                        "Member accepted project invitation",
                        displayName + " đã đồng ý tham gia dự án \"" + projectName + "\".",
                        displayName + " accepted the invitation to \"" + projectName + "\".",
                        "success",
                        projectId,
                        "PROJECT"
                );
            }
        } else {
            removeMember(projectId, target.getId());
            result.put("status", "DECLINED");
            if (notificationService != null && proj != null && proj.getLeaderUsername() != null) {
                notificationService.createNotification(
                        proj.getLeaderUsername(),
                        "Thành viên đã từ chối lời mời",
                        "Member declined project invitation",
                        displayName + " đã từ chối lời mời tham gia dự án \"" + projectName + "\".",
                        displayName + " declined the invitation to \"" + projectName + "\".",
                        "warning",
                        projectId,
                        "PROJECT"
                );
            }
        }
        return result;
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
        if (taskId == null) return null;
        TaskItem direct = taskMap.get(taskId);
        if (direct != null) return direct;
        return taskMap.values().stream()
                .filter(t -> taskId.equalsIgnoreCase(t.getIssueKey()))
                .findFirst()
                .orElse(null);
    }

    /**
     * Tạo mới một công việc trong dự án (chỉ Chủ dự án hoặc Phó dự án).
     * Tự kiểm tra assignee đã chấp nhận lời mời, sinh ID duy nhất tránh trùng DB, lưu MySQL và bắn thông báo.
     */
    public TaskItem createTask(TaskWrapper wrapper, String currentUsername) {
        if (wrapper == null || wrapper.getTitle() == null || wrapper.getTitle().trim().isEmpty()) {
            throw new BusinessException("Tiêu đề nhiệm vụ không được để trống!");
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isHttpReq = isHttpRequest(auth);
        String targetProjectId = wrapper.getProjectId() != null ? wrapper.getProjectId().trim() : "";
        if (isHttpReq && (targetProjectId.isEmpty() || !projectMap.containsKey(targetProjectId))) {
            throw new BusinessException("Công việc bắt buộc phải thuộc một dự án hợp lệ!");
        }

        String resolvedProjectId = !targetProjectId.isEmpty() ? targetProjectId : "PRJ-01";
        if (isHttpReq && !isProjectManagerAuth(resolvedProjectId, auth)) {
            throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền tạo công việc!");
        }
        String requestedAssignee = wrapper.getAssignedTo() != null ? wrapper.getAssignedTo() : currentUsername;
        validateAssigneeAccepted(resolvedProjectId, requestedAssignee);
        if (isHttpReq && wrapper.getDueDate() != null && !wrapper.getDueDate().trim().isEmpty()) {
            validateDueDateNotPast(wrapper.getDueDate(), "Hạn hoàn thành công việc");
        }

        String requestedId = wrapper.getId() != null ? wrapper.getId().trim() : "";
        boolean idExists = !requestedId.isEmpty() && (taskMap.containsKey(requestedId) || existsInDb(TaskItem.class, requestedId));
        String id = (!requestedId.isEmpty() && !idExists) ? requestedId : null;
        if (id == null) {
            int seq = 100 + taskMap.size() + 1;
            id = "TSK-" + seq;
            while (taskMap.containsKey(id) || existsInDb(TaskItem.class, id)) {
                seq++;
                id = "TSK-" + seq;
            }
        }
        String resolvedIssueKey = (!idExists && wrapper.getIssueKey() != null && !wrapper.getIssueKey().trim().isEmpty())
                ? wrapper.getIssueKey().trim()
                : id;

        TaskItem task = new TaskItem(
                id,
                resolvedProjectId,
                wrapper.getTitle().trim(),
                wrapper.getDescription(),
                requestedAssignee,
                wrapper.getAssignedBy() != null ? wrapper.getAssignedBy() : currentUsername,
                wrapper.getDueDate() != null ? wrapper.getDueDate() : java.time.LocalDate.now().plusDays(14).toString(),
                wrapper.getPriority() != null ? wrapper.getPriority() : "MEDIUM",
                wrapper.getStatus() != null ? wrapper.getStatus() : "TODO"
        );
        task.setChecklistJson(wrapper.getChecklistJson());

        // Jira Issue Fields
        task.setIssueKey(resolvedIssueKey);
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
        task.setRepoId(wrapper.getRepoId());
        task.setBranchName(wrapper.getBranchName());
        task.setPrUrl(wrapper.getPrUrl());
        task.setCommentsJson(wrapper.getCommentsJson());
        if (wrapper.getCommentsCount() != null) {
            task.setCommentsCount(wrapper.getCommentsCount());
        }

        taskMap.put(task.getId(), task);

        if (entityManager != null) {
            try {
                entityManager.persist(task);
            } catch (Exception ex) {
                logger.warn("Could not persist task to DB: {}", ex.getMessage());
            }
        }

        if (notificationService != null) {
            String key = task.getIssueKey() != null ? task.getIssueKey() : task.getId();
            String assigneeRaw = task.getAssignedTo() != null ? task.getAssignedTo().trim() : "";
            String assigneeUsername = !assigneeRaw.isEmpty() && customUserDetailsService != null
                    ? customUserDetailsService.resolveUsername(assigneeRaw)
                    : assigneeRaw;
            if (assigneeUsername != null && !assigneeUsername.isEmpty()
                    && !assigneeUsername.equalsIgnoreCase(currentUsername)) {
                notificationService.createNotification(
                        assigneeUsername,
                        "Bạn được giao công việc mới: " + key,
                        "New task assigned: " + key,
                        "Công việc \"" + task.getTitle() + "\" vừa được giao cho bạn.",
                        "Task \"" + task.getTitle() + "\" was assigned to you.",
                        "info",
                        key,
                        "TASK"
                );
            }
            Project project = task.getProjectId() != null ? projectMap.get(task.getProjectId()) : null;
            String leader = project != null && project.getLeaderUsername() != null
                    ? project.getLeaderUsername().trim()
                    : "";
            if (!leader.isEmpty() && !leader.equalsIgnoreCase(currentUsername) && !assigneeRaw.isEmpty()) {
                notificationService.upsertTaskNotification(
                        leader,
                        "Đã giao việc cho " + assigneeRaw + ": " + key,
                        "Assigned to " + assigneeRaw + ": " + key,
                        "\"" + task.getTitle() + "\" đã được giao cho " + assigneeRaw + ".",
                        "\"" + task.getTitle() + "\" was assigned to " + assigneeRaw + ".",
                        "info",
                        key
                );
            }
        }

        return task;
    }

    /**
     * Cập nhật thông tin công việc và đồng bộ xuống MySQL.
     * - Chủ/Phó dự án được sửa toàn bộ trường.
     * - Thành viên được giao việc chỉ được sửa trạng thái tiến độ, link nguồn (PR URL/nhánh), checklist và bình luận.
     */
    public TaskItem updateTask(String id, TaskWrapper wrapper) {
        TaskItem existing = taskMap.get(id);
        if (existing == null && id != null) {
            existing = taskMap.values().stream()
                    .filter(t -> id.equalsIgnoreCase(t.getIssueKey()))
                    .findFirst()
                    .orElse(null);
        }
        if (existing == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + id);
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isHttpReq = isHttpRequest(auth);
        boolean isManager = !isHttpReq || isProjectManagerAuth(existing.getProjectId(), auth);
        if (!isManager) {
            String authName = safeTrim(auth.getName());
            String authFullName = "";
            if (customUserDetailsService != null) {
                CustomUserDetailsService.UserInfo info = customUserDetailsService.findUserInfo(authName);
                if (info != null && info.getFullName() != null) {
                    authFullName = info.getFullName().trim();
                }
            }
            String assignedTo = safeTrim(existing.getAssignedTo());
            boolean isAssignee = !assignedTo.isEmpty()
                    && (assignedTo.equalsIgnoreCase(authName) || (!authFullName.isEmpty() && assignedTo.equalsIgnoreCase(authFullName)));
            if (!isAssignee) {
                throw new BusinessException("Bạn không có quyền chỉnh sửa công việc này!");
            }

            boolean modifiedRestrictedField =
                    (wrapper.getTitle() != null && !sameText(wrapper.getTitle(), existing.getTitle()))
                    || (wrapper.getDescription() != null && !sameText(wrapper.getDescription(), existing.getDescription()))
                    || (wrapper.getAssignedTo() != null && !sameText(wrapper.getAssignedTo(), existing.getAssignedTo()))
                    || (wrapper.getDueDate() != null && !sameText(wrapper.getDueDate(), existing.getDueDate()))
                    || (wrapper.getPriority() != null && !safeTrim(wrapper.getPriority()).equalsIgnoreCase(safeTrim(existing.getPriority())))
                    || (wrapper.getIssueType() != null && !safeTrim(wrapper.getIssueType()).equalsIgnoreCase(safeTrim(existing.getIssueType())))
                    || (wrapper.getEpicKey() != null && !sameText(wrapper.getEpicKey(), existing.getEpicKey()))
                    || (wrapper.getStoryPoints() != null && !Objects.equals(wrapper.getStoryPoints(), existing.getStoryPoints()))
                    || (wrapper.getSprintId() != null && !sameText(wrapper.getSprintId(), existing.getSprintId()))
                    || (wrapper.getProjectId() != null && !sameText(wrapper.getProjectId(), existing.getProjectId()));
            if (modifiedRestrictedField) {
                throw new BusinessException("Thành viên chỉ được cập nhật link nguồn, nhánh, tiến độ, checklist và bình luận của công việc được giao!");
            }
        }

        if (wrapper.getPrUrl() != null && !wrapper.getPrUrl().trim().isEmpty()) {
            wrapper.setPrUrl(validateRepositoryUrl(wrapper.getPrUrl(), false));
        }

        if (wrapper.getStatus() != null && !wrapper.getStatus().trim().isEmpty()) {
            String previousStatus = normalizeTaskStatus(existing.getStatus());
            String normalizedTarget = normalizeTaskStatus(wrapper.getStatus());
            validateSequentialTransition(existing.getStatus(), normalizedTarget);
            validateStatusTransitionPermission(existing, existing.getStatus(), normalizedTarget);
            existing.setStatus(normalizedTarget);
            existing.setResolution("DONE".equals(normalizedTarget) ? "DONE" : "UNRESOLVED");
            notifyStatusTransition(existing, previousStatus, normalizedTarget);
        }

        if (wrapper.getTitle() != null) {
            if (wrapper.getTitle().trim().isEmpty()) {
                throw new BusinessException("Tiêu đề nhiệm vụ không được để trống!");
            }
            existing.setTitle(wrapper.getTitle().trim());
        }
        if (wrapper.getDescription() != null) existing.setDescription(wrapper.getDescription());
        if (wrapper.getAssignedTo() != null) {
            validateAssigneeAccepted(existing.getProjectId(), wrapper.getAssignedTo());
            existing.setAssignedTo(wrapper.getAssignedTo());
        }
        if (isHttpReq && wrapper.getDueDate() != null && !wrapper.getDueDate().trim().isEmpty()) {
            validateDueDateNotPast(wrapper.getDueDate(), "Hạn hoàn thành công việc");
        }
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
        if (wrapper.getRepoId() != null) existing.setRepoId(wrapper.getRepoId());
        if (wrapper.getBranchName() != null) existing.setBranchName(wrapper.getBranchName());
        if (wrapper.getPrUrl() != null) existing.setPrUrl(wrapper.getPrUrl());
        if (wrapper.getCommentsJson() != null) existing.setCommentsJson(wrapper.getCommentsJson());
        if (wrapper.getCommentsCount() != null) existing.setCommentsCount(wrapper.getCommentsCount());

        if (entityManager != null) {
            try {
                entityManager.merge(existing);
            } catch (Exception ex) {
                logger.warn("Could not merge task to DB: {}", ex.getMessage());
            }
        }

        return existing;
    }

    /**
     * Chặn giao việc cho thành viên còn ở trạng thái PENDING (chưa bấm Đồng ý tham gia dự án).
     */
    private void validateAssigneeAccepted(String projectId, String rawAssignedTo) {
        if (projectId == null || rawAssignedTo == null || rawAssignedTo.trim().isEmpty()) {
            return;
        }
        List<ProjectMember> members = memberMap.get(projectId);
        if (members == null || members.isEmpty()) {
            return;
        }
        String candidate = rawAssignedTo.trim();
        String resolvedUser = customUserDetailsService != null
                ? customUserDetailsService.resolveUsername(candidate)
                : candidate;
        for (ProjectMember m : members) {
            if (!"PENDING".equalsIgnoreCase(m.getStatus())) {
                continue;
            }
            boolean matchUsername = m.getUsername() != null
                    && (m.getUsername().trim().equalsIgnoreCase(candidate)
                    || (resolvedUser != null && m.getUsername().trim().equalsIgnoreCase(resolvedUser)));
            boolean matchFullName = m.getFullName() != null && m.getFullName().trim().equalsIgnoreCase(candidate);
            if (matchUsername || matchFullName) {
                throw new BusinessException("Thành viên này chưa đồng ý tham gia dự án, chưa thể giao việc!");
            }
        }
    }

    /**
     * Chuẩn hóa các tên trạng thái về 5 giai đoạn chuẩn + BLOCKED/REWORK
     */
    public static String normalizeTaskStatus(String rawStatus) {
        if (rawStatus == null) return "TODO";
        String upper = rawStatus.trim().toUpperCase().replace("-", "_");
        switch (upper) {
            case "IN_PROGRESS":
            case "PROGRESS":
            case "DOING":
                return "DOING";
            case "REVIEW":
            case "IN_REVIEW":
                return "IN_REVIEW";
            case "QA":
            case "TESTING":
                return "TESTING";
            case "COMPLETED":
            case "DONE":
                return "DONE";
            case "REWORK":
                return "REWORK";
            case "BLOCKED":
                return "BLOCKED";
            case "OPEN":
            case "NEW":
            case "TODO":
            default:
                return "TODO";
        }
    }

    /**
     * Kiểm tra quy tắc chuyển trạng thái theo luồng Jira:
     * TODO -> DOING -> IN_REVIEW / DONE -> TESTING (có thể kéo lại DOING nếu chưa đạt)
     */
    public void validateSequentialTransition(String rawCurrent, String rawTarget) {
        String current = normalizeTaskStatus(rawCurrent);
        String target = normalizeTaskStatus(rawTarget);

        if (current.equals(target)) {
            return;
        }

        boolean allowed = false;
        switch (current) {
            case "TODO":
                allowed = "DOING".equals(target) || "BLOCKED".equals(target);
                break;
            case "DOING":
                allowed = "TODO".equals(target) || "IN_REVIEW".equals(target) || "TESTING".equals(target) || "DONE".equals(target) || "BLOCKED".equals(target);
                break;
            case "BLOCKED":
                allowed = "TODO".equals(target) || "DOING".equals(target);
                break;
            case "IN_REVIEW":
                allowed = "DONE".equals(target) || "TESTING".equals(target) || "REWORK".equals(target) || "DOING".equals(target);
                break;
            case "REWORK":
                allowed = "DOING".equals(target) || "IN_REVIEW".equals(target) || "TESTING".equals(target) || "DONE".equals(target);
                break;
            case "DONE":
                allowed = "TESTING".equals(target) || "DOING".equals(target) || "IN_REVIEW".equals(target) || "REWORK".equals(target);
                break;
            case "TESTING":
                allowed = "DONE".equals(target) || "DOING".equals(target) || "REWORK".equals(target);
                break;
            default:
                allowed = false;
        }

        if (!allowed) {
            throw new BusinessException(String.format(
                    "Không thể nhảy cóc trạng thái từ [%s] sang [%s]! Công việc phải đi đúng luồng: TODO -> DOING -> IN_REVIEW / DONE -> TESTING.",
                    current, target));
        }
    }

    /**
     * Kiểm tra phân quyền chi tiết khi chuyển trạng thái công việc trên request HTTP thực tế:
     * - Bước thực hiện (TODO -> DOING -> IN_REVIEW / DONE): chỉ người được giao việc (Assignee).
     * - Bước kiểm tra / không duyệt / kiểm thử (từ IN_REVIEW, DONE, TESTING): chỉ Chủ dự án hoặc Phó dự án.
     */
    private void validateStatusTransitionPermission(TaskItem existing, String currentStage, String targetStage) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return;
        }
        // Only enforce on real HTTP requests (JwtAuthenticationFilter sets WebAuthenticationDetails);
        // JUnit @WithMockUser tests run without WebAuthenticationDetails.
        if (!(auth.getDetails() instanceof WebAuthenticationDetails)) {
            return;
        }
        for (GrantedAuthority ga : auth.getAuthorities()) {
            if ("ROLE_ADMIN".equals(ga.getAuthority())) {
                return;
            }
        }
        String authName = auth.getName() != null ? auth.getName().trim() : "";
        String authFullName = "";
        if (customUserDetailsService != null) {
            CustomUserDetailsService.UserInfo info = customUserDetailsService.findUserInfo(authName);
            if (info != null && info.getFullName() != null) {
                authFullName = info.getFullName().trim();
            }
        }

        String cur = normalizeTaskStatus(currentStage);
        String tgt = normalizeTaskStatus(targetStage);
        if (cur.equals(tgt)) return;

        boolean isExecutionStep = ("TODO".equals(cur) && "DOING".equals(tgt))
                || (("DOING".equals(cur) || "REWORK".equals(cur) || "BLOCKED".equals(cur))
                    && ("TESTING".equals(tgt) || "IN_REVIEW".equals(tgt) || "DONE".equals(tgt) || "DOING".equals(tgt) || "TODO".equals(tgt) || "BLOCKED".equals(tgt)));
        boolean isReviewOrQaStep = "IN_REVIEW".equals(cur) || "TESTING".equals(cur) || "DONE".equals(cur);

        if (isExecutionStep) {
            String assignedTo = existing.getAssignedTo() != null ? existing.getAssignedTo().trim() : "";
            boolean isAssignee = !assignedTo.isEmpty() && (
                    assignedTo.equalsIgnoreCase(authName)
                    || (!authFullName.isEmpty() && assignedTo.equalsIgnoreCase(authFullName))
            );
            if (!isAssignee) {
                throw new BusinessException("Chỉ người được giao công việc ("
                        + (assignedTo.isEmpty() ? "—" : assignedTo)
                        + ") mới có quyền chuyển trạng thái thực hiện hoặc đánh dấu Hoàn thành!");
            }
        } else if (isReviewOrQaStep) {
            if (!isProjectManagerAuth(existing.getProjectId(), auth)) {
                throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền duyệt, chuyển Kiểm thử hoặc kéo lại Đang thực hiện!");
            }
        }
    }

    /**
     * Chuyển trạng thái công việc (mặc định có gửi thông báo cho assignee và nhóm quản lý).
     */
    public TaskItem updateTaskStatus(String id, String status) {
        return updateTaskStatus(id, status, true);
    }

    /**
     * Thực thi chuyển trạng thái sau khi kiểm tra đúng trình tự 5 bước (validateSequentialTransition)
     * và đúng phân quyền người thực hiện / người duyệt (validateStatusTransitionPermission).
     */
    public TaskItem updateTaskStatus(String id, String status, boolean notifyAssignee) {
        TaskItem existing = taskMap.get(id);
        if (existing == null && id != null) {
            existing = taskMap.values().stream()
                    .filter(t -> id.equalsIgnoreCase(t.getIssueKey()))
                    .findFirst()
                    .orElse(null);
        }
        if (existing == null) {
            throw new BusinessException("Không tìm thấy nhiệm vụ với mã: " + id);
        }

        String previousStatus = normalizeTaskStatus(existing.getStatus());
        String normalizedTarget = normalizeTaskStatus(status);
        validateSequentialTransition(existing.getStatus(), normalizedTarget);
        validateStatusTransitionPermission(existing, existing.getStatus(), normalizedTarget);

        existing.setStatus(normalizedTarget);
        if ("DONE".equals(normalizedTarget)) {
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

        if (notifyAssignee) {
            notifyStatusTransition(existing, previousStatus, normalizedTarget);
        }

        return existing;
    }

    /**
     * Điều phối thông báo sau khi task đổi trạng thái:
     * - Thành viên phụ trách nhận thông báo khi được duyệt, bị trả về sửa hoặc hoàn thành.
     * - Chủ dự án và các Phó dự án nhận thông báo gộp (upsert) theo từng task để theo dõi tiến độ mà không bị spam.
     */
    private void notifyStatusTransition(TaskItem task, String previousStatus, String nextStatus) {
        if (notificationService == null || task == null || previousStatus.equals(nextStatus)) {
            return;
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String actor = (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal()))
                ? auth.getName()
                : "";

        String key = task.getIssueKey() != null && !task.getIssueKey().isEmpty() ? task.getIssueKey() : task.getId();
        String label = task.getTitle() != null && !task.getTitle().isEmpty() ? task.getTitle() : key;
        String rawAssignee = task.getAssignedTo() != null ? task.getAssignedTo().trim() : "";
        String recipient = !rawAssignee.isEmpty() && customUserDetailsService != null
                ? customUserDetailsService.resolveUsername(rawAssignee)
                : rawAssignee;

        boolean toDoing = "DOING".equals(nextStatus) || "REWORK".equals(nextStatus);

        // 1. Thông báo cho thành viên phụ trách
        if (recipient != null && !recipient.isEmpty() && (actor.isEmpty() || !recipient.equalsIgnoreCase(actor))) {
            if ("DONE".equals(previousStatus) && toDoing) {
                notificationService.createNotification(
                        recipient,
                        "Công việc chưa được duyệt, quay lại Đang thực hiện: " + key,
                        "Task returned from Done to In Progress: " + key,
                        "\"" + label + "\" chưa đạt yêu cầu và đã được kéo lại Đang thực hiện để sửa.",
                        "\"" + label + "\" was moved back from Done to In Progress for updates.",
                        "warning",
                        key,
                        "TASK"
                );
            } else if ("TESTING".equals(previousStatus) && toDoing) {
                notificationService.createNotification(
                        recipient,
                        "Kiểm thử phát hiện lỗi: " + key,
                        "QA found issues: " + key,
                        "\"" + label + "\" cần sửa lại sau kiểm thử.",
                        "\"" + label + "\" requires fixes after QA.",
                        "warning",
                        key,
                        "TASK"
                );
            } else if ("IN_REVIEW".equals(previousStatus) && toDoing) {
                notificationService.createNotification(
                        recipient,
                        "Công việc cần chỉnh sửa lại: " + key,
                        "Task returned for rework: " + key,
                        "\"" + label + "\" bị từ chối và chuyển về Đang làm.",
                        "\"" + label + "\" was returned to In Progress.",
                        "warning",
                        key,
                        "TASK"
                );
            } else if ("DONE".equals(nextStatus) && ("TESTING".equals(previousStatus) || "IN_REVIEW".equals(previousStatus))) {
                notificationService.createNotification(
                        recipient,
                        "Công việc đã hoàn thành: " + key,
                        "Task approved as Done: " + key,
                        "\"" + label + "\" đã được duyệt và hoàn thành.",
                        "\"" + label + "\" was approved and marked Done.",
                        "success",
                        key,
                        "TASK"
                );
            } else if ("TESTING".equals(nextStatus)) {
                notificationService.createNotification(
                        recipient,
                        "Công việc được chuyển sang Kiểm thử: " + key,
                        "Task moved to Testing: " + key,
                        "\"" + label + "\" đang được kiểm thử.",
                        "\"" + label + "\" was moved to Testing.",
                        "info",
                        key,
                        "TASK"
                );
            }
        }

        // 2. Thông báo cho chủ dự án và các phó dự án (gom nhóm theo task để tránh spam)
        Project project = task.getProjectId() != null ? projectMap.get(task.getProjectId()) : null;
        Set<String> managerRecipients = new LinkedHashSet<>();
        if (project != null && project.getLeaderUsername() != null && !project.getLeaderUsername().trim().isEmpty()) {
            managerRecipients.add(project.getLeaderUsername().trim());
        }
        List<ProjectMember> projMembers = task.getProjectId() != null ? memberMap.get(task.getProjectId()) : null;
        if (projMembers != null) {
            for (ProjectMember pm : projMembers) {
                if (pm.getUsername() != null && !pm.getUsername().trim().isEmpty()
                        && !"PENDING".equalsIgnoreCase(pm.getStatus())
                        && ("LEADER".equalsIgnoreCase(pm.getRoleInGroup()) || "DEPUTY".equalsIgnoreCase(pm.getRoleInGroup()))) {
                    managerRecipients.add(pm.getUsername().trim());
                }
            }
        }
        String actorDisplay = !rawAssignee.isEmpty() ? rawAssignee : (!actor.isEmpty() ? actor : "Thành viên");
        for (String mgr : managerRecipients) {
            if (!actor.isEmpty() && mgr.equalsIgnoreCase(actor)) continue;
            if ("TODO".equals(previousStatus) && toDoing) {
                notificationService.upsertTaskNotification(
                        mgr,
                        actorDisplay + " đã chuyển sang Đang làm: " + key,
                        actorDisplay + " moved to In Progress: " + key,
                        "\"" + label + "\" đang được thực hiện.",
                        "\"" + label + "\" is now In Progress.",
                        "info",
                        key
                );
            } else if (toDoing && ("IN_REVIEW".equals(previousStatus) || "TESTING".equals(previousStatus) || "DONE".equals(previousStatus))) {
                notificationService.upsertTaskNotification(
                        mgr,
                        "Đã kéo lại Đang thực hiện: " + key,
                        "Returned to In Progress: " + key,
                        "\"" + label + "\" đã quay lại Đang làm để chỉnh sửa.",
                        "\"" + label + "\" returned to In Progress for updates.",
                        "warning",
                        key
                );
            } else if ("DOING".equals(previousStatus) && ("IN_REVIEW".equals(nextStatus) || "TESTING".equals(nextStatus))) {
                notificationService.upsertTaskNotification(
                        mgr,
                        actorDisplay + ("TESTING".equals(nextStatus) ? " đã chuyển sang Kiểm thử: " : " đang chờ được duyệt: ") + key,
                        actorDisplay + ("TESTING".equals(nextStatus) ? " moved to Testing: " : " requested review: ") + key,
                        "\"" + label + ("TESTING".equals(nextStatus) ? "\" đã chuyển sang Kiểm thử, chờ bạn kiểm tra." : "\" đang chờ bạn duyệt."),
                        "\"" + label + ("TESTING".equals(nextStatus) ? "\" moved to Testing for verification." : "\" is waiting for your review."),
                        "warning",
                        key
                );
            } else if ("DONE".equals(nextStatus)) {
                notificationService.upsertTaskNotification(
                        mgr,
                        actorDisplay + " đã chuyển sang Hoàn thành (DONE): " + key,
                        actorDisplay + " marked as Done: " + key,
                        "\"" + label + "\" đã chuyển sang DONE. Hãy kiểm tra và kéo lại Đang thực hiện nếu chưa đạt.",
                        "\"" + label + "\" was moved to Done. Review and return to In Progress if needed.",
                        "success",
                        key
                );
            }
        }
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
        TaskItem existing = getTaskById(id);
        if (existing == null) {
            return false;
        }
        String canonicalId = existing.getId();
        taskMap.remove(canonicalId);
        if (entityManager != null) {
            try {
                TaskItem managed = entityManager.find(TaskItem.class, canonicalId);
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

    /**
     * Tạo chu kỳ (Sprint) mới cho dự án (chỉ Chủ/Phó dự án), kiểm tra ngày bắt đầu không ở quá khứ và ngày kết thúc >= ngày bắt đầu.
     */
    public Sprint createSprint(SprintWrapper wrapper) {
        if (wrapper == null || wrapper.getName() == null || wrapper.getName().trim().isEmpty()) {
            throw new BusinessException("Tên Sprint không được để trống!");
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isHttpReq = isHttpRequest(auth);
        String resolvedProjectId = wrapper.getProjectId() != null && !wrapper.getProjectId().trim().isEmpty()
                ? wrapper.getProjectId().trim()
                : "PRJ-01";
        if (isHttpReq && !isProjectManagerAuth(resolvedProjectId, auth)) {
            throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền tạo chu kỳ Sprint!");
        }
        validateSprintDates(wrapper.getStartDate(), wrapper.getEndDate(), isHttpReq);

        String requestedId = wrapper.getId() != null ? wrapper.getId().trim() : "";
        boolean idExists = !requestedId.isEmpty() && (sprintMap.containsKey(requestedId) || existsInDb(Sprint.class, requestedId));
        String id = (!requestedId.isEmpty() && !idExists) ? requestedId : null;
        if (id == null) {
            int seq = sprintMap.size() + 1;
            id = "SPR-0" + seq;
            while (sprintMap.containsKey(id) || existsInDb(Sprint.class, id)) {
                seq++;
                id = "SPR-0" + seq;
            }
        }
        Sprint sprint = new Sprint(
                id,
                resolvedProjectId,
                wrapper.getName().trim(),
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

    private void validateDueDateNotPast(String rawDueDate, String fieldLabel) {
        if (rawDueDate == null || rawDueDate.trim().isEmpty()) {
            return;
        }
        java.time.LocalDate due;
        try {
            due = java.time.LocalDate.parse(rawDueDate.trim());
        } catch (Exception ex) {
            throw new BusinessException(fieldLabel + " không hợp lệ (định dạng YYYY-MM-DD).");
        }
        if (due.isBefore(java.time.LocalDate.now())) {
            throw new BusinessException(fieldLabel + " không được trước ngày hôm nay!");
        }
    }

    private void validateSprintDates(String rawStart, String rawEnd, boolean checkNotPast) {
        java.time.LocalDate start = null;
        java.time.LocalDate end = null;
        if (rawStart != null && !rawStart.trim().isEmpty()) {
            try {
                start = java.time.LocalDate.parse(rawStart.trim());
            } catch (Exception ex) {
                throw new BusinessException("Ngày bắt đầu Sprint không hợp lệ (định dạng YYYY-MM-DD).");
            }
            if (checkNotPast && start.isBefore(java.time.LocalDate.now())) {
                throw new BusinessException("Ngày bắt đầu Sprint không được nhỏ hơn ngày hiện tại!");
            }
        }
        if (rawEnd != null && !rawEnd.trim().isEmpty()) {
            try {
                end = java.time.LocalDate.parse(rawEnd.trim());
            } catch (Exception ex) {
                throw new BusinessException("Ngày kết thúc Sprint không hợp lệ (định dạng YYYY-MM-DD).");
            }
        }
        if (start != null && end != null && end.isBefore(start)) {
            throw new BusinessException("Ngày kết thúc Sprint không được trước ngày bắt đầu!");
        }
    }

    /**
     * Cập nhật chu kỳ (Sprint): chỉ Chủ/Phó dự án, kiểm tra ngày hợp lệ và lưu thay đổi xuống MySQL.
     */
    public Sprint updateSprint(String id, SprintWrapper wrapper) {
        Sprint existing = sprintMap.get(id);
        if (existing == null) {
            throw new BusinessException("Không tìm thấy Sprint với mã: " + id);
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(auth) && !isProjectManagerAuth(existing.getProjectId(), auth)) {
            throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền chỉnh sửa Sprint!");
        }
        if (wrapper.getName() != null) {
            if (wrapper.getName().trim().isEmpty()) {
                throw new BusinessException("Tên Sprint không được để trống!");
            }
            existing.setName(wrapper.getName().trim());
        }
        String nextStart = wrapper.getStartDate() != null ? wrapper.getStartDate() : existing.getStartDate();
        String nextEnd = wrapper.getEndDate() != null ? wrapper.getEndDate() : existing.getEndDate();
        validateSprintDates(nextStart, nextEnd, false);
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

    /**
     * Xóa chu kỳ khỏi bộ nhớ đệm và MySQL (chỉ Chủ/Phó dự án).
     */
    public boolean deleteSprint(String id) {
        Sprint existing = sprintMap.get(id);
        if (existing == null) {
            return false;
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(auth) && !isProjectManagerAuth(existing.getProjectId(), auth)) {
            throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền xóa Sprint!");
        }
        Sprint removed = sprintMap.remove(id);
        // Gỡ liên kết sprintId trên các công việc thuộc chu kỳ vừa xóa để việc quay về danh sách chưa gán Sprint
        for (TaskItem t : taskMap.values()) {
            if (id.equals(t.getSprintId())) {
                t.setSprintId("");
            }
        }
        if (entityManager != null) {
            try {
                entityManager.createQuery("UPDATE TaskItem t SET t.sprintId = '' WHERE t.sprintId = :sid")
                        .setParameter("sid", id)
                        .executeUpdate();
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

    /**
     * Kiểm tra định dạng URL hoàn chỉnh (http/https có tên miền hoặc IP hợp lệ, chặn chuỗi lửng như "https://").
     */
    public String validateRepositoryUrl(String rawUrl, boolean required) {
        if (rawUrl == null || rawUrl.trim().isEmpty()) {
            if (required) {
                throw new BusinessException("Vui lòng nhập đường dẫn URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/... hoặc https://github.com/...)!");
            }
            return null;
        }
        String trimmed = rawUrl.trim();
        if (trimmed.matches("(?i)^https?://+$") || trimmed.matches(".*\\s+.*")) {
            throw new BusinessException("Vui lòng nhập đường dẫn URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/... hoặc https://github.com/...)!");
        }
        try {
            java.net.URI uri = new java.net.URI(trimmed);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (scheme == null || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) || host == null) {
                throw new BusinessException("Vui lòng nhập đường dẫn URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/... hoặc https://github.com/...)!");
            }
            String lowerHost = host.toLowerCase(Locale.ROOT);
            boolean validHost = "localhost".equals(lowerHost)
                    || lowerHost.matches("^[a-z0-9-]+(\\.[a-z0-9-]+)*\\.[a-z]{2,}$");
            if (!validHost && lowerHost.matches("^\\d{1,3}(\\.\\d{1,3}){3}$")) {
                validHost = Arrays.stream(lowerHost.split("\\."))
                        .allMatch(octet -> Integer.parseInt(octet) <= 255);
            }
            if (!validHost) {
                throw new BusinessException("Vui lòng nhập đường dẫn URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/... hoặc https://github.com/...)!");
            }
            return trimmed;
        } catch (java.net.URISyntaxException ex) {
            throw new BusinessException("Vui lòng nhập đường dẫn URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/... hoặc https://github.com/...)!");
        }
    }

    /**
     * Thêm tài nguyên / liên kết mới cho dự án (chỉ Chủ/Phó dự án, URL bắt buộc hợp lệ).
     */
    public Repository createRepository(Repository repo) {
        if (repo == null || repo.getName() == null || repo.getName().trim().isEmpty()) {
            throw new BusinessException("Tên kho mã nguồn không được để trống!");
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(auth) && !isProjectManagerAuth(repo.getProjectId(), auth)) {
            throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền thêm Tài nguyên & Liên kết!");
        }
        if (repo.getCloneUrl() != null) {
            repo.setCloneUrl(validateRepositoryUrl(repo.getCloneUrl(), true));
        }
        if (repo.getId() == null || repo.getId().trim().isEmpty()) {
            repo.setId("REPO-" + System.currentTimeMillis() % 100000);
        }
        if (repo.getDefaultBranch() == null || repo.getDefaultBranch().trim().isEmpty()) {
            repo.setDefaultBranch("main");
        }
        if (repo.getProviderType() == null || repo.getProviderType().trim().isEmpty()) {
            repo.setProviderType("GitHub");
        }
        repoMap.put(repo.getId(), repo);
        persistToDb(repo);
        return repo;
    }

    public Repository updateRepository(String id, Repository patch) {
        Repository existing = repoMap.get(id);
        if (existing == null) {
            throw new BusinessException("Không tìm thấy kho mã nguồn với mã: " + id);
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(auth) && !isProjectManagerAuth(existing.getProjectId(), auth)) {
            throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền sửa Tài nguyên & Liên kết!");
        }
        if (patch != null) {
            if (patch.getName() != null && !patch.getName().trim().isEmpty()) {
                existing.setName(patch.getName().trim());
            }
            if (patch.getCloneUrl() != null) {
                existing.setCloneUrl(validateRepositoryUrl(patch.getCloneUrl(), true));
            }
            if (patch.getDefaultBranch() != null && !patch.getDefaultBranch().trim().isEmpty()) {
                existing.setDefaultBranch(patch.getDefaultBranch().trim());
            }
            if (patch.getProviderType() != null && !patch.getProviderType().trim().isEmpty()) {
                existing.setProviderType(patch.getProviderType().trim());
            }
            if (patch.getDescription() != null) {
                existing.setDescription(patch.getDescription());
            }
            if (patch.getVisibility() != null) {
                existing.setVisibility(patch.getVisibility());
            }
            if (patch.getMainLanguage() != null) {
                existing.setMainLanguage(patch.getMainLanguage());
            }
        }
        mergeToDb(existing);
        return existing;
    }

    public boolean deleteRepository(String id) {
        Repository existing = repoMap.get(id);
        if (existing == null) {
            return false;
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (isHttpRequest(auth) && !isProjectManagerAuth(existing.getProjectId(), auth)) {
            throw new BusinessException("Chỉ Chủ dự án hoặc Phó dự án mới có quyền gỡ Tài nguyên & Liên kết!");
        }
        Repository removed = repoMap.remove(id);
        if (entityManager != null) {
            try {
                Repository managed = entityManager.find(Repository.class, id);
                if (managed != null) {
                    entityManager.remove(managed);
                }
            } catch (Exception ex) {
                logger.warn("Could not delete repository from DB: {}", ex.getMessage());
            }
        }
        return true;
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

    /**
     * Lưu tin nhắn trao đổi mới vào kênh chat của dự án (bộ nhớ đệm + bảng CHAT_MESSAGES trong MySQL).
     */
    public ChatMessageItem sendChatMessage(ChatMessageWrapper wrapper, String username, String fullName, String role) {
        if (wrapper == null || wrapper.getContent() == null || wrapper.getContent().trim().isEmpty()) {
            throw new BusinessException("Nội dung tin nhắn không được để trống!");
        }

        String pid = wrapper.getProjectId() != null ? wrapper.getProjectId() : "PRJ-01";
        List<ChatMessageItem> list = chatMap.computeIfAbsent(pid, k -> new ArrayList<>());

        String senderName = fullName != null ? fullName.trim() : "";
        if ((senderName.isEmpty() || senderName.equalsIgnoreCase(String.valueOf(username))) && customUserDetailsService != null && username != null) {
            CustomUserDetailsService.UserInfo info = customUserDetailsService.findUserInfo(username);
            if (info != null && info.getFullName() != null && !info.getFullName().trim().isEmpty()) {
                senderName = info.getFullName().trim();
            }
        }
        if (senderName.isEmpty()) {
            senderName = username != null ? username : "Thành viên";
        }

        String id = "MSG-" + System.currentTimeMillis() + "-" + (list.size() + 1);
        ChatMessageItem msg = new ChatMessageItem(
                id,
                pid,
                username != null ? username : "anonymous",
                senderName,
                role != null ? role : "MEMBER",
                wrapper.getContent().trim()
        );

        list.add(msg);
        persistToDb(msg);
        return msg;
    }
}
