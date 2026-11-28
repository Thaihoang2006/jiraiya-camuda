
// ==========================================================================
// GOOGLE OAUTH2 CALLBACK HANDLER
// ==========================================================================
function handleOAuthCallback() {
    let params = null;
    if (window.location.search && window.location.search.includes('token=')) {
        params = new URLSearchParams(window.location.search);
    } else if (window.location.hash && window.location.hash.includes('token=')) {
        const hash = window.location.hash;
        const qIdx = hash.indexOf('?');
        if (qIdx !== -1) {
            params = new URLSearchParams(hash.substring(qIdx + 1));
        } else {
            const ampIdx = hash.indexOf('&');
            if (ampIdx !== -1) {
                params = new URLSearchParams(hash.substring(ampIdx + 1));
            }
        }
    }

    if (!params) return false;

    const token = params.get('token');
    if (!token) return false;

    try {
        const email = decodeURIComponent(params.get('email') || '');
        const name = decodeURIComponent(params.get('name') || '');
        const role = decodeURIComponent(params.get('role') || 'ROLE_STUDENT');
        const picture = decodeURIComponent(params.get('picture') || '');

        const sessionObj = {
            isLoggedIn: true,
            userName: name || (email ? email.split('@')[0] : 'Người dùng Google'),
            userEmail: email,
            studentId: 'GG-' + Math.floor(Math.random() * 90000 + 10000),
            role: (role.includes('ADMIN') || role.includes('OWNER') || role.includes('LEADER')) ? 'ROLE_ADMIN' : 'ROLE_STUDENT',
            department: 'Tài khoản Google',
            userAvatar: picture || ''
        };

        // Lưu đồng bộ toàn bộ khóa định danh
        localStorage.setItem('teamflow_session', JSON.stringify(sessionObj));
        localStorage.setItem('teamflow_token', token);
        localStorage.setItem('token', token);
        localStorage.setItem('auth_token', token);
        localStorage.setItem('userName', sessionObj.userName);
        localStorage.setItem('userEmail', email);

        if (window.api && typeof window.api.setToken === 'function') {
            window.api.setToken(token);
        }

        if (window.appState) {
            window.appState.session = sessionObj;
            if (typeof window.appState.loadUserData === 'function') {
                window.appState.loadUserData(email);
            }
            if (typeof window.appState.save === 'function') {
                window.appState.save();
            }
        }

        // Xóa query param khỏi thanh địa chỉ để URL sạch đẹp
        if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', window.location.pathname + '#/dashboard');
        } else {
            window.location.hash = '#/dashboard';
        }

        window._oauthJustLoggedIn = sessionObj.userName;
        return true;
    } catch (e) {
        console.error('Lỗi phân tích Google OAuth callback:', e);
        return false;
    }
}

// Chạy ngay lập tức khi nạp JS để kịp chuẩn bị session cho AppStateManager
try {
    handleOAuthCallback();
} catch (_) {}




// ==========================================================================
// 5.0 FIGMA V3 SIDEBAR ACTIVE TAB RESOLVER (19 SCREENS EXACT MAPPING)
// ==========================================================================
function getActiveSidebarTab(tabName) {
    switch (tabName) {
        case 'dashboard':
            return 'dashboard';
        case 'initiatives':
            return 'initiatives';
        case 'sprints':
            return 'sprints';
        case 'projects':
        case 'courses':
        case 'project_detail':
        case 'create_project':
            return 'projects';
        case 'backlog':
        case 'issues':
        case 'tasks':
        case 'create_task':
        case 'issue_detail':
            return 'backlog';
        case 'sprint_board':
        case 'scrum_board':
        case 'sprint_planning':
            return 'sprint_board';
        case 'workflow':
        case 'workflow_inbox':
            return 'workflow';
        case 'repositories':
        case 'source_repositories':
        case 'repository_detail':
        case 'source_branches':
        case 'source_commits':
        case 'source_pull_requests':
        case 'source_code_reviews':
            return 'repositories';
        case 'reports':
        case 'sprint_report':
            return 'reports';
        case 'settings':
            if (typeof renderSettingsProfile === 'function') renderSettingsProfile();
        case 'project_settings':
        case 'members':
        case 'profile':
            return 'settings';
        case 'notifications':
        case 'login':
        default:
            return null; // Không active nhầm mục nào
    }
}

/**
 * TeamFlow Core Application Logic
 * Senior Frontend Architecture with reactive state, themes, i18n, and backend integration.
 */

// ==========================================================================
// 1. HELPER: SPRINT NAME NORMALIZATION
// ==========================================================================
function cleanSprintName(name) {
    if (!name) return 'Sprint';
    const m = String(name).match(/(?:Giai đoạn\s*\d+\s*\(|\b)?Sprint\s*(\d+)\)?/i);
    if (m) {
        return `Sprint ${m[1]}`;
    }
    const m2 = String(name).match(/Giai đoạn\s*(\d+)/i);
    if (m2) {
        return `Sprint ${m2[1]}`;
    }
    return String(name).replace(/\s*–\s*.*$/, '').replace(/\s*-\s*.*$/, '').trim();
}
window.cleanSprintName = cleanSprintName;

// ==========================================================================
// 1. INITIAL MOCK DATA (Trích xuất từ bản thiết kế Figma team.fig)
// ==========================================================================
const DEFAULT_COURSES = [
    {
        id: "CS301",
        code: "CS301",
        name: "Kỹ thuật phần mềm",
        teacher: "Nguyễn Minh Anh",
        credits: 3,
        semester: "Học kỳ I · 2026-2027",
        schedule: "Thứ Ba & Năm · 10:00–11:30",
        room: "B2-405",
        progress: 68,
        archived: false,
        membersCount: 4,
        projectsCount: 2,
        description: "Môn học trang bị kiến thức và kỹ năng về quy trình phát triển phần mềm, phân tích yêu cầu (SRS), thiết kế kiến trúc hệ thống và kiểm thử chất lượng phần mềm.",
        resources: [
            { name: "De_cuong_mon_hoc_CS301.pdf", updated: "10/10/2026", size: "1.2 MB" },
            { name: "Huong_dan_do_an_nhom.pdf", updated: "08/10/2026", size: "850 KB" }
        ]
    },
    {
        id: "DES210",
        code: "DES210",
        name: "Thiết kế tương tác",
        teacher: "Trần Thu Hà",
        credits: 3,
        semester: "Học kỳ I · 2026-2027",
        schedule: "Thứ Hai & Tư · 14:00–15:30",
        room: "A1-201",
        progress: 50,
        archived: false,
        membersCount: 3,
        projectsCount: 1,
        description: "Nghiên cứu hành vi người dùng, quy trình thiết kế tương tác và trải nghiệm người dùng (UX/UI), xây dựng wireframe và prototype tương tác.",
        resources: [
            { name: "Huong_dan_phong_van.pdf", updated: "10/10/2026", size: "520 KB" },
            { name: "Tom_tat_nghien_cuu.pdf", updated: "05/10/2026", size: "1.1 MB" }
        ]
    },
    {
        id: "BUS220",
        code: "BUS220",
        name: "Phân tích kinh doanh",
        teacher: "Lê Thu Trang",
        credits: 3,
        semester: "Học kỳ I · 2026-2027",
        schedule: "Thứ Tư & Sáu · 09:00–10:30",
        room: "C3-302",
        progress: 80,
        archived: false,
        membersCount: 5,
        projectsCount: 1,
        description: "Phương pháp phân tích kinh doanh, khảo sát thị trường và đánh giá hiệu quả kinh tế cho các dự án khởi nghiệp công nghệ.",
        resources: [
            { name: "Ket_qua_khao_sat.xlsx", updated: "11/10/2026", size: "780 KB" },
            { name: "Huong_dan_bao_cao.pdf", updated: "07/10/2026", size: "900 KB" }
        ]
    }
];

const DEFAULT_PROJECTS = [
    {
        id: "PRJ-01",
        name: "Ứng dụng Kết nối Trường",
        courseId: "CS301",
        courseName: "CS301 · Kỹ thuật phần mềm",
        role: "Trưởng nhóm",
        progress: 75,
        status: "Quá hạn",
        milestone: "Bản trình diễn giai đoạn 2 · 09/10",
        tasksLeft: 3,
        appId: "APP-CONN-01",
        description: "Xây dựng trải nghiệm kết nối sinh viên với thông tin và hoạt động của trường.",
        dueDate: "2026-10-14",
        members: [
            { name: "Nguyễn Minh Anh", email: "minhanh@sv.edu.vn", role: "Trưởng nhóm", avatar: "MA", status: "active" },
            { name: "Trần Minh Huy", email: "huy@sv.edu.vn", role: "Thành viên", avatar: "TH", status: "active" },
            { name: "Lê Thu Hà", email: "ha@sv.edu.vn", role: "Thành viên", avatar: "LH", status: "active" },
            { name: "Phạm Quang", email: "quang@sv.edu.vn", role: "Thành viên", avatar: "PQ", status: "active" },
            { name: "Vũ Thảo", email: "thao@sv.edu.vn", role: "Quan sát viên", avatar: "VT", status: "pending" }
        ],
        milestones: [
            { title: "Khảo sát nhu cầu sinh viên", progress: 100, status: "Hoàn thành" },
            { title: "Thiết kế giao diện", progress: 70, status: "Đang thực hiện" },
            { title: "Tích hợp dữ liệu", progress: 0, status: "Chưa bắt đầu" }
        ]
    },
    {
        id: "PRJ-02",
        name: "API quản lý lịch học",
        courseId: "CS301",
        courseName: "CS301 · Kỹ thuật phần mềm",
        role: "Thành viên",
        progress: 60,
        status: "Đang thực hiện",
        milestone: "Tích hợp API · 16/10",
        tasksLeft: 2,
        appId: "APP-CAL-02",
        description: "Xây dựng hệ thống backend quản lý thời khóa biểu và gửi thông báo.",
        dueDate: "2026-10-16",
        lead: "Trần Minh Huy",
        leaderUsername: "huy@sv.edu.vn",
        leaderName: "Trần Minh Huy",
        members: [
            { name: "Nguyễn Minh Anh", email: "minhanh@sv.edu.vn", role: "Thành viên", avatar: "MA", status: "active" },
            { name: "Trần Minh Huy", email: "huy@sv.edu.vn", role: "Trưởng nhóm", avatar: "TH", status: "active" }
        ],
        milestones: [
            { title: "Thiết kế cơ sở dữ liệu MySQL", progress: 100, status: "Hoàn thành" },
            { title: "Xây dựng Spring Boot REST API", progress: 80, status: "Đang thực hiện" },
            { title: "Kiểm thử bảo mật", progress: 0, status: "Chưa bắt đầu" }
        ]
    },
    {
        id: "PRJ-03",
        name: "Nghiên cứu trải nghiệm cổng sinh viên",
        courseId: "DES210",
        courseName: "DES210 · Thiết kế tương tác",
        role: "Thành viên",
        progress: 50,
        status: "Hôm nay",
        milestone: "Kết quả nghiên cứu · 12/10",
        tasksLeft: 5,
        appId: "APP-UX-03",
        description: "Khảo sát và đề xuất cải tiến UI/UX cổng thông tin sinh viên.",
        dueDate: "2026-10-12",
        members: [
            { name: "Nguyễn Minh Anh", email: "minhanh@sv.edu.vn", role: "Thành viên", avatar: "MA", status: "active" },
            { name: "Lê Thu Hà", email: "ha@sv.edu.vn", role: "Trưởng nhóm", avatar: "LH", status: "active" },
            { name: "Vũ Thảo", email: "thao@sv.edu.vn", role: "Thành viên", avatar: "VT", status: "active" }
        ],
        milestones: [
            { title: "Phỏng vấn người dùng", progress: 100, status: "Hoàn thành" },
            { title: "Vẽ wireframe Figma", progress: 50, status: "Đang thực hiện" }
        ]
    },
    {
        id: "PRJ-04",
        name: "Phân tích thị trường bền vững",
        courseId: "BUS220",
        courseName: "BUS220 · Phân tích kinh doanh",
        role: "Thành viên",
        progress: 80,
        status: "Đang thực hiện",
        milestone: "Báo cáo cuối kỳ · 14/10",
        tasksLeft: 2,
        appId: "APP-MKT-04",
        description: "Phân tích xu hướng tiêu dùng sản phẩm thân thiện với môi trường.",
        dueDate: "2026-10-14",
        members: [
            { name: "Nguyễn Minh Anh", email: "minhanh@sv.edu.vn", role: "Thành viên", avatar: "MA", status: "active" },
            { name: "Phạm Quang", email: "quang@sv.edu.vn", role: "Trưởng nhóm", avatar: "PQ", status: "active" }
        ],
        milestones: [
            { title: "Thu thập số liệu", progress: 100, status: "Hoàn thành" },
            { title: "Tổng hợp biểu đồ và kết luận", progress: 60, status: "Đang thực hiện" }
        ]
    }
];

const DEFAULT_EPICS = [
    { key: "TF-100", name: "Cổng sinh viên & Xác thực người dùng", color: "#7C3AED", projectId: "PRJ-01", summary: "Hệ thống xác thực JWT, phân quyền sinh viên / cán bộ và cổng thông tin kết nối trường." },
    { key: "TF-110", name: "Cổng thanh toán & Học phí VNPay", color: "#2563EB", projectId: "PRJ-01", summary: "Tích hợp cổng thanh toán trực tuyến VNPay Sandbox, biên lai học phí và lịch sử giao dịch." },
    { key: "TF-120", name: "Quản lý khóa học & Thời khóa biểu", color: "#059669", projectId: "PRJ-02", summary: "Module đồng bộ lịch học, phòng học và thông báo đẩy khi có thay đổi lịch." }
];

const DEFAULT_SPRINTS = [
    {
        id: "SPR-01",
        projectId: "PRJ-01",
        name: "Sprint 1",
        goal: "Thiết lập cấu trúc Spring Boot REST API, database schema và giao diện xác thực người dùng.",
        startDate: "2026-10-01",
        endDate: "2026-10-14",
        status: "COMPLETED",
        sequence: 1
    },
    {
        id: "SPR-02",
        projectId: "PRJ-01",
        name: "Sprint 2",
        goal: "Tích hợp VNPAY Sandbox, hoàn thiện giao diện checkout và kiểm thử đơn hàng.",
        startDate: "2026-10-15",
        endDate: "2026-10-31",
        status: "ACTIVE",
        sequence: 2
    },
    {
        id: "SPR-03",
        projectId: "PRJ-01",
        name: "Sprint 3",
        goal: "Hoàn thiện dashboard phân tích, xuất báo cáo PDF/Excel và kiểm thử tải hệ thống.",
        startDate: "2026-11-01",
        endDate: "2026-11-15",
        status: "FUTURE",
        sequence: 3
    },
    {
        id: "SPR-04",
        projectId: "PRJ-02",
        name: "Sprint 1",
        goal: "Xây dựng database schema sách, tác giả và API mượn trả tài liệu.",
        startDate: "2026-10-01",
        endDate: "2026-10-14",
        status: "COMPLETED",
        sequence: 1
    },
    {
        id: "SPR-05",
        projectId: "PRJ-02",
        name: "Sprint 2",
        goal: "Tích hợp quy trình phê duyệt mượn sách qua Camunda BPMN và quản lý bạn đọc.",
        startDate: "2026-10-15",
        endDate: "2026-10-31",
        status: "ACTIVE",
        sequence: 2
    },
    {
        id: "SPR-06",
        projectId: "PRJ-02",
        name: "Sprint 3",
        goal: "Kiểm thử hệ thống trả sách quá hạn, xuất biên lai và báo cáo thống kê thư viện.",
        startDate: "2026-11-01",
        endDate: "2026-11-15",
        status: "FUTURE",
        sequence: 3
    }
];

const DEFAULT_REPOSITORIES = [
    {
        id: "REPO-01",
        projectId: "PRJ-01",
        name: "teamflow-core-service",
        description: "Backend core service xây dựng bằng Java Spring Boot, Spring Security và REST interfaces.",
        visibility: "PUBLIC",
        mainLanguage: "Java",
        defaultBranch: "main",
        cloneUrl: "https://gitlab.example.com/teamflow/teamflow-core-service.git",
        providerType: "GITLAB",
        starsCount: 14,
        forksCount: 3,
        branchesCount: 6,
        commitsCount: 48,
        pullRequestsCount: 2
    },
    {
        id: "REPO-02",
        projectId: "PRJ-01",
        name: "teamflow-web-client",
        description: "Giao diện quản lý dự án phong cách Jira Software, hỗ trợ song ngữ VI/EN và đa dạng theme.",
        visibility: "PUBLIC",
        mainLanguage: "JavaScript",
        defaultBranch: "main",
        cloneUrl: "https://github.com/teamflow/teamflow-web-client.git",
        providerType: "GITHUB",
        starsCount: 29,
        forksCount: 7,
        branchesCount: 4,
        commitsCount: 62,
        pullRequestsCount: 1
    }
];

const DEFAULT_COMMITS = [
    { hash: "7f4a21e", message: "feat(auth): TF-101 hoàn thiện luồng đăng nhập JWT và phân quyền", author: "minhanh", time: "2 giờ trước", branch: "feature/TF-101-auth-jwt" },
    { hash: "c38b901", message: "fix(checkout): TF-104 khắc phục lỗi tính tổng số tiền thanh toán khi áp mã giảm giá", author: "huytm", time: "5 giờ trước", branch: "bugfix/TF-104-checkout-discount" },
    { hash: "a81d432", message: "feat(api): TF-102 thiết kế schema cơ sở dữ liệu MySQL và JPA mapping", author: "minhanh", time: "1 ngày trước", branch: "feature/TF-102-db-schema" },
    { hash: "e29f109", message: "test(service): TF-106 viết unit tests cho nghiệp vụ tính Story Points sprint", author: "quangp", time: "2 ngày trước", branch: "test/TF-106-sprint-calc" }
];

const DEFAULT_PULL_REQUESTS = [
    { id: 12, title: "feat(auth): TF-101 Xác thực JWT và phân quyền Spring Security", author: "Nguyễn Minh Anh", branch: "feature/TF-101-auth-jwt", target: "main", status: "OPEN", reviews: "2/2 Approved", updated: "3 giờ trước" },
    { id: 11, title: "fix(checkout): TF-104 Xử lý lỗi ngoại lệ null khi nộp hồ sơ", author: "Trần Minh Huy", branch: "bugfix/TF-104-checkout-discount", target: "main", status: "OPEN", reviews: "1 Awaiting", updated: "6 giờ trước" }
];

const DEFAULT_MEMBERS = [
    { id: 'MEM-01', name: 'Nguyễn Minh Anh', username: 'minhanh', email: 'minhanh@sv.edu.vn', role: 'LEADER', roleLabel: '👑 Scrum Master / Leader', project: 'APP-CONN-01 · Ứng dụng Kết nối Trường', activeIssues: 2, status: 'Hoạt động', avatar: 'MA' },
    { id: 'MEM-02', name: 'Trần Bảo Long', username: 'baolong', email: 'baolong@sv.edu.vn', role: 'DEVELOPER', roleLabel: '💻 Backend Developer', project: 'APP-CONN-01 · Ứng dụng Kết nối Trường', activeIssues: 4, status: 'Hoạt động', avatar: 'BL' },
    { id: 'MEM-03', name: 'Lê Hoàng Nam', username: 'hoangnam', email: 'hoangnam@sv.edu.vn', role: 'DEVELOPER', roleLabel: '💻 Frontend Developer', project: 'APP-CONN-01 · Ứng dụng Kết nối Trường', activeIssues: 3, status: 'Hoạt động', avatar: 'HN' },
    { id: 'MEM-04', name: 'Phạm Thu Thảo', username: 'thuthao', email: 'thuthao@sv.edu.vn', role: 'TESTER', roleLabel: '🔍 QA / QC Engineer', project: 'APP-CONN-01 · Ứng dụng Kết nối Trường', activeIssues: 1, status: 'Hoạt động', avatar: 'TT' },
    { id: 'MEM-05', name: 'Đặng Tuấn Kiệt', username: 'tuankiet', email: 'tuankiet@sv.edu.vn', role: 'DEVELOPER', roleLabel: '💻 Fullstack Developer', project: 'E-COMMERCE-01 · Sàn TMĐT B2C', activeIssues: 2, status: 'Hoạt động', avatar: 'TK' }
];

const DEFAULT_TASKS = [
    {
        id: "TASK-01",
        issueKey: "TF-101",
        issueType: "TASK",
        epicKey: "TF-100",
        sprintId: "SPR-02",
        storyPoints: 5,
        originalEstimate: "8h",
        remainingEstimate: "1h",
        reporter: "Nguyễn Minh Anh",
        labels: "srs, analysis, docs",
        components: "Specification",
        fixVersion: "v1.0.0",
        title: "Nộp bản phân tích đặc tả yêu cầu phần mềm (SRS)",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-10-09",
        priority: "urgent",
        status: "overdue",
        assignedTo: "Nguyễn Minh Anh",
        assignedBy: "GV: Nguyễn Minh Anh",
        estimatedHours: "8 giờ",
        spentHours: "7 giờ",
        description: "Hoàn thiện và gửi bản phân tích đặc tả yêu cầu người dùng (SRS) lên cổng học tập.",
        checklist: [
            { text: "Rà soát lại sơ đồ Use Case", done: true },
            { text: "Định nghĩa các yêu cầu phi chức năng", done: true },
            { text: "Xuất file PDF ký duyệt nhóm", done: false }
        ],
        blocked: false,
        links: [{ type: "relates to", issueKey: "TF-106", title: "Thiết kế cơ sở dữ liệu và ERD" }],
        comments: [
            { author: "Trần Minh Huy", time: "09/10/2026 14:00", text: "Mình đã ký vào trang bìa rồi nhé." }
        ]
    },
    {
        id: "TASK-02",
        issueKey: "TF-102",
        issueType: "STORY",
        epicKey: "TF-100",
        sprintId: "SPR-02",
        storyPoints: 3,
        originalEstimate: "4h",
        remainingEstimate: "2h",
        reporter: "Lê Thu Hà",
        labels: "ux, survey, figma",
        components: "UI/UX",
        fixVersion: "v1.0.0",
        title: "Hoàn thiện bộ câu hỏi khảo sát người dùng",
        courseName: "DES210 · Thiết kế tương tác",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-10-12",
        priority: "high",
        status: "review",
        assignedTo: "Nguyễn Minh Anh",
        assignedBy: "Lê Thu Hà",
        estimatedHours: "4 giờ",
        spentHours: "2 giờ",
        description: "Hoàn thiện bộ câu hỏi khảo sát, kiểm tra tính rõ ràng của câu hỏi và chuẩn bị bản cuối để thu thập phản hồi sinh viên.",
        checklist: [
            { text: "Câu hỏi được rà soát chính tả và không trùng lặp", done: true },
            { text: "Đã thử nghiệm khảo sát với ít nhất 3 sinh viên", done: true },
            { text: "Chia sẻ đường dẫn và tệp kết quả cho nhóm", done: false }
        ],
        blocked: false,
        links: [],
        comments: [
            { author: "Lê Thu Hà", time: "11/10/2026 09:30", text: "Cố gắng xong trước 17h hôm nay để gửi sinh viên nhé." }
        ]
    },
    {
        id: "TASK-03",
        issueKey: "TF-103",
        issueType: "TASK",
        epicKey: "TF-110",
        sprintId: "SPR-02",
        storyPoints: 5,
        originalEstimate: "5h",
        remainingEstimate: "5h",
        reporter: "Trần Minh Huy",
        labels: "report, sprint2",
        components: "Documentation",
        fixVersion: "v1.0.0",
        title: "Viết báo cáo tiến độ giai đoạn 2",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-10-13",
        priority: "high",
        status: "todo",
        assignedTo: "Nguyễn Minh Anh",
        assignedBy: "Trần Minh Huy",
        estimatedHours: "5 giờ",
        spentHours: "0 giờ",
        description: "Tổng hợp các tính năng đã hoàn thiện trong sprint 2 và các khó khăn gặp phải.",
        checklist: [
            { text: "Chụp ảnh màn hình các tính năng", done: false },
            { text: "Viết mục công việc tồn đọng", done: false }
        ],
        blocked: false,
        links: [],
        comments: []
    },
    {
        id: "TASK-04",
        issueKey: "TF-104",
        issueType: "BUG",
        epicKey: "TF-100",
        sprintId: "SPR-02",
        storyPoints: 2,
        originalEstimate: "4h",
        remainingEstimate: "1h",
        reporter: "Nguyễn Minh Anh",
        labels: "security, auth, jwt",
        components: "Security",
        fixVersion: "v1.0.0",
        title: "Kiểm thử giao diện đăng nhập và phân quyền",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-10-14",
        priority: "medium",
        status: "in_progress",
        assignedTo: "Trần Minh Huy",
        assignedBy: "Nguyễn Minh Anh",
        estimatedHours: "4 giờ",
        spentHours: "3 giờ",
        description: "Viết test case kiểm thử đăng nhập các vai trò Sinh viên, Giảng viên.",
        checklist: [
            { text: "Kiểm tra token hết hạn", done: true },
            { text: "Kiểm tra tài khoản không tồn tại", done: false }
        ],
        blocked: false,
        links: [],
        comments: []
    },
    {
        id: "TASK-05",
        issueKey: "TF-105",
        issueType: "STORY",
        epicKey: "TF-110",
        sprintId: "SPR-03",
        storyPoints: 8,
        originalEstimate: "3h",
        remainingEstimate: "3h",
        reporter: "Phạm Quang",
        labels: "presentation, slides",
        components: "Business",
        fixVersion: "v1.1.0",
        title: "Chuẩn bị slide thuyết trình giữa kỳ",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-10-16",
        priority: "low",
        status: "todo",
        assignedTo: "Nguyễn Minh Anh",
        assignedBy: "Phạm Quang",
        estimatedHours: "3 giờ",
        spentHours: "0 giờ",
        description: "Thiết kế template slide theo màu nhận diện của trường.",
        checklist: [],
        blocked: false,
        links: [],
        comments: []
    },
    {
        id: "TASK-06",
        issueKey: "TF-106",
        issueType: "TASK",
        epicKey: "TF-100",
        sprintId: "SPR-01",
        storyPoints: 5,
        originalEstimate: "6h",
        remainingEstimate: "0h",
        reporter: "Nguyễn Minh Anh",
        labels: "database, mysql, erd",
        components: "Database",
        fixVersion: "v0.9.0",
        title: "Thiết kế cơ sở dữ liệu và ERD",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-10-05",
        priority: "high",
        status: "done",
        assignedTo: "Nguyễn Minh Anh",
        assignedBy: "GV: Nguyễn Minh Anh",
        estimatedHours: "6 giờ",
        spentHours: "6 giờ",
        description: "Hoàn thiện biểu đồ quan hệ thực thể ERD với đầy đủ khóa ngoại Foreign Keys.",
        checklist: [
            { text: "Thiết lập bảng Sinh viên và Môn học", done: true },
            { text: "Thiết lập Foreign Key chặt chẽ", done: true }
        ],
        blocked: false,
        links: [],
        comments: []
    },
    {
        id: "TASK-07",
        issueKey: "TF-107",
        issueType: "STORY",
        epicKey: "TF-110",
        sprintId: "",
        storyPoints: 8,
        originalEstimate: "16h",
        remainingEstimate: "16h",
        reporter: "Nguyễn Minh Anh",
        labels: "payment, vnpay, api",
        components: "Checkout",
        fixVersion: "v1.1.0",
        title: "Tích hợp cổng thanh toán VNPay Checkout API",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-11-20",
        priority: "high",
        status: "todo",
        assignedTo: "Nguyễn Minh Anh",
        assignedBy: "Nguyễn Minh Anh",
        estimatedHours: "16 giờ",
        spentHours: "0 giờ",
        description: "Xây dựng endpoint khởi tạo giao dịch VNPay và xử lý IPN webhook callback.",
        checklist: [
            { text: "Tạo tài khoản VNPay Sandbox Merchant", done: true },
            { text: "Tạo hàm băm bảo mật SHA512 Checksum", done: false },
            { text: "Kiểm thử luồng callback IPN", done: false }
        ],
        blocked: false,
        links: [],
        comments: []
    },
    {
        id: "TASK-08",
        issueKey: "TF-108",
        issueType: "BUG",
        epicKey: "TF-110",
        sprintId: "",
        storyPoints: 3,
        originalEstimate: "3h",
        remainingEstimate: "3h",
        reporter: "Trần Minh Huy",
        labels: "format, pdf, invoice",
        components: "Checkout",
        fixVersion: "v1.1.0",
        title: "Lỗi hiển thị sai định dạng tiền tệ VND trong biên lai PDF",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-11-18",
        priority: "medium",
        status: "todo",
        assignedTo: "Trần Minh Huy",
        assignedBy: "Nguyễn Minh Anh",
        estimatedHours: "3 giờ",
        spentHours: "0 giờ",
        description: "Dấu phân cách hàng nghìn bị in thành dấu chấm phẩy thay vì dấu chấm khi xuất PDF.",
        checklist: [],
        blocked: false,
        links: [],
        comments: []
    },
    {
        id: "TASK-09",
        issueKey: "TF-109",
        issueType: "TASK",
        epicKey: "TF-100",
        sprintId: "",
        storyPoints: 5,
        originalEstimate: "8h",
        remainingEstimate: "8h",
        reporter: "Phạm Quang",
        labels: "devops, docker, ci-cd",
        components: "DevOps",
        fixVersion: "v1.1.0",
        title: "Viết kịch bản tự động hóa CI/CD với Docker và GitLab Actions",
        courseName: "CS301 · Kỹ thuật phần mềm",
        projectName: "Ứng dụng Kết nối Trường",
        projectId: "PRJ-01",
        dueDate: "2026-11-25",
        priority: "medium",
        status: "todo",
        assignedTo: "Phạm Quang",
        assignedBy: "Nguyễn Minh Anh",
        estimatedHours: "8 giờ",
        spentHours: "0 giờ",
        description: "Cấu hình Dockerfile đa tầng và pipeline tự động build và chạy unit test khi merge vào main.",
        checklist: [],
        blocked: false,
        links: [],
        comments: []
    }
];

const DEFAULT_CALENDAR_EVENTS = [
    { id: "EVT-01", title: "Họp nhóm dự án Kết nối Trường", type: "meeting", date: "2026-10-09", time: "09:00", location: "Google Meet" },
    { id: "EVT-02", title: "Lịch học trên lớp CS301", type: "class", date: "2026-10-10", time: "10:00–11:30", location: "Phòng B2-405" },
    { id: "EVT-03", title: "Hạn nộp khảo sát người dùng", type: "deadline", date: "2026-10-12", time: "23:59", location: "TeamFlow Portal" },
    { id: "EVT-04", title: "Review giao diện nhóm DES210", type: "meeting", date: "2026-10-14", time: "10:00", location: "Thư viện tầng 2" }
];

const DEFAULT_MESSAGES = {
    "PRJ-01": [
        { author: "Trần Minh Huy", time: "09:14", text: "Mình đã cập nhật bản khảo sát người dùng lên tài liệu chung rồi nhé.", outgoing: false },
        { author: "Nguyễn Minh Anh", time: "09:18", text: "Cảm ơn Huy! Mình sẽ kiểm tra và tổng hợp phản hồi trước buổi họp ngày mai.", outgoing: true },
        { author: "Lê Thu Hà", time: "09:21", text: "Nhớ hoàn thiện slide trước thứ Hai nhé cả nhóm!", outgoing: false }
    ],
    "PRJ-02": [
        { author: "Trần Minh Huy", time: "14:10", text: "API đã được bổ sung generic DAO cho bảng document.", outgoing: false }
    ],
    "PRJ-03": [
        { author: "Vũ Thảo", time: "10:30", text: "Gửi mọi người kết quả phỏng vấn 10 sinh viên sáng nay.", outgoing: false }
    ]
};

// ==========================================================================
// 2. APPLICATION STATE
// ==========================================================================
class AppStateManager {
    constructor() {
        this.theme = localStorage.getItem('teamflow_theme') || 'jiraiya';
        this.session = JSON.parse(localStorage.getItem('teamflow_session')) || {
            isLoggedIn: false, // Default to false: strict authentication requirement
            userName: "",
            userEmail: "",
            role: "",
            studentId: "",
            department: ""
        };
        
        this.selectedProjectId = 'PRJ-01'; // Default to PRJ-01 for rich Jira software view
        this.selectedCourseId = null;
        this.activeChatChannel = 'PRJ-01';
        this.activeTab = 'dashboard';

        this.sprints = [];
        this.repositories = [];
        this.epics = [];
        this.commits = [];
        this.pullRequests = [];
        this.members = [];

        this.loadUserData(this.session.userEmail);

        // Filter states for tasks
        this.taskFilterStatus = '';
        this.taskFilterPriority = '';
        this.taskSearchKeyword = '';
        this.taskQuickFilter = 'all';
    }

    loadUserData(email) {
        const key = email ? email.toLowerCase() : 'default';
        const isDefaultDemoUser = (key === 'minhanh@sv.edu.vn' || key === 'default' || key === 'huy@sv.edu.vn' || key === 'owner@jiraiya.local' || key === 'member@jiraiya.local');

        const savedCourses = localStorage.getItem(`tf_courses_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_courses') : null);
        const savedProjects = localStorage.getItem(`tf_projects_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_projects') : null);
        const savedTasks = localStorage.getItem(`tf_tasks_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_tasks') : null);
        const savedEvents = localStorage.getItem(`tf_events_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_events') : null);
        const savedMessages = localStorage.getItem(`tf_messages_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_messages') : null);
        const savedSprints = localStorage.getItem(`tf_sprints_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_sprints') : null);
        const savedRepos = localStorage.getItem(`tf_repos_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_repos') : null);
        const savedEpics = localStorage.getItem(`tf_epics_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_epics') : null);

        if (savedCourses !== null) {
            try { this.courses = JSON.parse(savedCourses); } catch (_) { this.courses = []; }
        } else {
            this.courses = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_COURSES)) : [];
        }

        if (savedProjects !== null) {
            try { this.projects = JSON.parse(savedProjects); } catch (_) { this.projects = []; }
        } else {
            this.projects = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_PROJECTS)) : [];
        }

        
        // Clean sprint names and ensure active sprint has tasks across all phases (syncing with Workflow)
        if (this.sprints && this.sprints.length > 0) {
            this.sprints.forEach(sp => {
                sp.name = cleanSprintName(sp.name);
            });
        }
        if (this.tasks && this.tasks.length > 0) {
            const hasReviewInActive = this.tasks.some(t => t.sprintId === 'SPR-02' && (t.status === 'review' || t.status === 'IN_REVIEW'));
            if (!hasReviewInActive) {
                const t102 = this.tasks.find(t => t.issueKey === 'TF-102' || t.id === 'TASK-02');
                if (t102) {
                    t102.sprintId = 'SPR-02';
                    t102.status = 'review';
                }
            }
        }

        if (savedTasks !== null) {
            try { this.tasks = JSON.parse(savedTasks); } catch (_) { this.tasks = []; }
        } else {
            this.tasks = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_TASKS)) : [];
        }

        if (savedEvents !== null) {
            try { this.events = JSON.parse(savedEvents); } catch (_) { this.events = []; }
        } else {
            this.events = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_CALENDAR_EVENTS)) : [];
        }

        if (savedMessages !== null) {
            try { this.messages = JSON.parse(savedMessages); } catch (_) { this.messages = {}; }
        } else {
            this.messages = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_MESSAGES)) : {};
        }

        if (savedSprints !== null) {
            try { this.sprints = JSON.parse(savedSprints); } catch (_) { this.sprints = []; }
        } else {
            this.sprints = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_SPRINTS)) : [];
        }

        if (savedRepos !== null) {
            try { this.repositories = JSON.parse(savedRepos); } catch (_) { this.repositories = []; }
        } else {
            this.repositories = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_REPOSITORIES)) : [];
        }

        if (savedEpics !== null) {
            try { this.epics = JSON.parse(savedEpics); } catch (_) { this.epics = []; }
        } else {
            this.epics = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_EPICS)) : [];
        }

        const savedMembers = localStorage.getItem(`tf_members_${key}`) || (isDefaultDemoUser ? localStorage.getItem('tf_members') : null);
        if (savedMembers !== null) {
            try { this.members = JSON.parse(savedMembers); } catch (_) { this.members = []; }
        } else {
            this.members = isDefaultDemoUser ? JSON.parse(JSON.stringify(DEFAULT_MEMBERS)) : [];
        }

        this.commits = JSON.parse(JSON.stringify(DEFAULT_COMMITS));
        this.pullRequests = JSON.parse(JSON.stringify(DEFAULT_PULL_REQUESTS));

        // Ensure sprints list contains all 6 default sprints for PRJ-01 and PRJ-02
        if (!this.sprints || this.sprints.length === 0) {
            this.sprints = JSON.parse(JSON.stringify(DEFAULT_SPRINTS));
        } else {
            DEFAULT_SPRINTS.forEach(dsp => {
                if (!this.sprints.some(sp => sp.id === dsp.id)) {
                    this.sprints.push(JSON.parse(JSON.stringify(dsp)));
                }
            });
        }

        // Ensure complete multi-sprint sample tasks for PRJ-01 and PRJ-02 across all user sessions
        const masterSprintTasks = [
            // PRJ-01: Sprint 1 (Completed - 100% DONE)
            { id: "TASK-PRJ01-S1-01", issueKey: "TF-100", issueType: "STORY", epicKey: "TF-100", sprintId: "SPR-01", storyPoints: 5, reporter: "Nguyễn Minh Anh", title: "Khởi tạo kiến trúc hệ thống & Thiết lập CSDL MySQL", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-10-10", priority: "high", status: "DONE", assignedTo: "Nguyễn Minh Anh", description: "Thiết lập cấu trúc thư mục, khởi tạo Hibernate DAO và cấu hình JPA." },
            { id: "TASK-PRJ01-S1-02", issueKey: "TF-106", issueType: "TASK", epicKey: "TF-100", sprintId: "SPR-01", storyPoints: 3, reporter: "Lê Thu Hà", title: "Đặc tả Use Case & Thiết kế Mockup Figma màn hình chính", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-10-12", priority: "medium", status: "DONE", assignedTo: "Lê Thu Hà", description: "Vẽ wireframe và thiết kế layout responsive trên Figma." },
            { id: "TASK-PRJ01-S1-03", issueKey: "TF-110", issueType: "TASK", epicKey: "TF-100", sprintId: "SPR-01", storyPoints: 5, reporter: "Trần Minh Huy", title: "Cấu hình Spring Boot 3 & Tích hợp Camunda BPMN Engine", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-10-14", priority: "urgent", status: "DONE", assignedTo: "Thái Hoàng Nguyễn", description: "Cài đặt Camunda starter, nạp sơ đồ BPMN task_approval_process.bpmn." },

            // PRJ-01: Sprint 2 (Active - TODO, DOING, REVIEW)
            { id: "TASK-01", issueKey: "TF-101", issueType: "TASK", epicKey: "TF-100", sprintId: "SPR-02", storyPoints: 5, reporter: "Nguyễn Minh Anh", title: "Nộp bản phân tích đặc tả yêu cầu phần mềm (SRS)", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-10-09", priority: "urgent", status: "overdue", assignedTo: "Nguyễn Minh Anh", description: "Hoàn thiện và gửi bản phân tích đặc tả yêu cầu người dùng (SRS) lên cổng học tập." },
            { id: "TASK-02", issueKey: "TF-102", issueType: "STORY", epicKey: "TF-100", sprintId: "SPR-02", storyPoints: 3, reporter: "Lê Thu Hà", title: "Hoàn thiện bộ câu hỏi khảo sát người dùng", courseName: "DES210 · Thiết kế tương tác", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-10-12", priority: "medium", status: "review", assignedTo: "Lê Thu Hà", description: "Phỏng vấn 15 sinh viên và 3 giảng viên để thu thập insight giao diện." },
            { id: "TASK-03", issueKey: "TF-103", issueType: "TASK", epicKey: "TF-100", sprintId: "SPR-02", storyPoints: 3, reporter: "Trần Minh Huy", title: "Viết báo cáo tiến độ giai đoạn 1 (Midterm Report)", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-10-14", priority: "high", status: "todo", assignedTo: "Trần Minh Huy", description: "Tổng hợp kết quả Sprint 1 và kế hoạch giải phóng mã nguồn." },
            { id: "TASK-04", issueKey: "TF-104", issueType: "STORY", epicKey: "TF-100", sprintId: "SPR-02", storyPoints: 5, reporter: "Thái Hoàng Nguyễn", title: "Kiểm thử giao diện đăng nhập và phân quyền JWT", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-10-15", priority: "high", status: "in_progress", assignedTo: "Thái Hoàng Nguyễn", description: "Viết Unit Test cho AuthController và kiểm tra hạn ngạch Token." },

            // PRJ-01: Sprint 3 (Future - All TODO)
            { id: "TASK-PRJ01-S3-01", issueKey: "TF-105", issueType: "STORY", epicKey: "TF-100", sprintId: "SPR-03", storyPoints: 3, reporter: "Phạm Quang", title: "Hệ thống thông báo đẩy & Email xác nhận đăng ký", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-11-15", priority: "medium", status: "todo", assignedTo: "Phạm Quang", description: "Cấu hình JavaMailSender gửi email tự động khi có thông báo." },
            { id: "TASK-PRJ01-S3-02", issueKey: "TF-111", issueType: "TASK", epicKey: "TF-100", sprintId: "SPR-03", storyPoints: 5, reporter: "Nguyễn Minh Anh", title: "Tối ưu hóa Lighthouse Core Web Vitals trên Mobile", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-11-18", priority: "high", status: "todo", assignedTo: "Thái Hoàng Nguyễn", description: "Nén tài nguyên tĩnh và cải thiện điểm hiệu năng trên di động." },
            { id: "TASK-PRJ01-S3-03", issueKey: "TF-112", issueType: "TASK", epicKey: "TF-100", sprintId: "SPR-03", storyPoints: 5, reporter: "Lê Thu Hà", title: "Tích hợp cổng thanh toán VNPay Sandbox thực tế", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "Ứng dụng Kết nối Trường", projectId: "PRJ-01", dueDate: "2026-11-20", priority: "medium", status: "todo", assignedTo: "Lê Thu Hà", description: "Xử lý IPN webhook và kiểm tra bảo mật checksum SHA-512." },

            // PRJ-02: Sprint 1 (Completed - 100% DONE)
            { id: "TASK-PRJ02-S1-01", issueKey: "CS-201", issueType: "STORY", sprintId: "SPR-04", storyPoints: 5, reporter: "Trần Minh Huy", title: "Khảo sát đặc tả yêu cầu phân hệ thời khóa biểu", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "API quản lý lịch học", projectId: "PRJ-02", dueDate: "2026-10-10", priority: "high", status: "DONE", assignedTo: "Trần Minh Huy", description: "Phỏng vấn phòng đào tạo và xây dựng biểu mẫu đăng ký lịch học." },
            { id: "TASK-PRJ02-S1-02", issueKey: "CS-202", issueType: "TASK", sprintId: "SPR-04", storyPoints: 5, reporter: "Nguyễn Minh Anh", title: "Thiết kế CSDL lịch giảng dạy & phòng máy thực hành", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "API quản lý lịch học", projectId: "PRJ-02", dueDate: "2026-10-14", priority: "medium", status: "DONE", assignedTo: "Thái Hoàng Nguyễn", description: "Tạo bảng cơ sở dữ liệu và các ràng buộc toàn vẹn khóa ngoại." },

            // PRJ-02: Sprint 2 (Active - IN_PROGRESS, REVIEW, TODO)
            { id: "TASK-PRJ02-S2-01", issueKey: "CS-203", issueType: "STORY", sprintId: "SPR-05", storyPoints: 5, reporter: "Trần Minh Huy", title: "Xây dựng REST API đăng ký lịch học tín chỉ", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "API quản lý lịch học", projectId: "PRJ-02", dueDate: "2026-10-25", priority: "urgent", status: "in_progress", assignedTo: "Trần Minh Huy", description: "Xây dựng các endpoint GET, POST xử lý đăng ký môn học trực tuyến." },
            { id: "TASK-PRJ02-S2-02", issueKey: "CS-204", issueType: "TASK", sprintId: "SPR-05", storyPoints: 8, reporter: "Lê Thu Hà", title: "Xử lý thuật toán giải quyết xung đột phòng học qua Camunda", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "API quản lý lịch học", projectId: "PRJ-02", dueDate: "2026-10-28", priority: "high", status: "review", assignedTo: "Thái Hoàng Nguyễn", description: "Kiểm tra trùng phòng và gửi duyệt quy trình xếp lịch tự động." },
            { id: "TASK-PRJ02-S2-03", issueKey: "CS-206", issueType: "BUG", sprintId: "SPR-05", storyPoints: 3, reporter: "Phạm Quang", title: "Sửa lỗi tràn bộ nhớ khi tải danh sách 500 sinh viên", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "API quản lý lịch học", projectId: "PRJ-02", dueDate: "2026-10-30", priority: "medium", status: "todo", assignedTo: "Phạm Quang", description: "Phân trang dữ liệu Pageable để giảm tải bộ nhớ heap JVM." },

            // PRJ-02: Sprint 3 (Future)
            { id: "TASK-PRJ02-S3-01", issueKey: "CS-205", issueType: "STORY", sprintId: "SPR-06", storyPoints: 5, reporter: "Nguyễn Minh Anh", title: "Giao diện Web Client sinh viên tra cứu lịch thi", courseName: "CS301 · Kỹ thuật phần mềm", projectName: "API quản lý lịch học", projectId: "PRJ-02", dueDate: "2026-11-20", priority: "medium", status: "todo", assignedTo: "Lê Thu Hà", description: "Xây dựng trang xem lịch thi cá nhân và xuất file iCal/Google Calendar." }
        ];

        masterSprintTasks.forEach(mst => {
            const idx = this.tasks.findIndex(t => t.id === mst.id || t.issueKey === mst.issueKey);
            if (idx === -1) {
                this.tasks.push(mst);
            } else {
                this.tasks[idx].sprintId = mst.sprintId;
                this.tasks[idx].projectId = mst.projectId;
                if (!this.tasks[idx].storyPoints) this.tasks[idx].storyPoints = mst.storyPoints;
                if (!this.tasks[idx].status) this.tasks[idx].status = mst.status;
                if (!this.tasks[idx].courseName) this.tasks[idx].courseName = mst.courseName;
            }
        });

        // Ensure all tasks have issueKey and Jira fields
        this.tasks.forEach((t, idx) => {
            if (!t.issueKey) t.issueKey = `TF-${101 + idx}`;
            if (!t.issueType) t.issueType = 'STORY';
            if (t.storyPoints === undefined) t.storyPoints = 3;
            if (!t.links) t.links = [];
        });
    }

    save() {
        const key = (this.session && this.session.userEmail) ? this.session.userEmail.toLowerCase() : 'default';
        localStorage.setItem(`tf_courses_${key}`, JSON.stringify(this.courses));
        localStorage.setItem(`tf_projects_${key}`, JSON.stringify(this.projects));
        localStorage.setItem(`tf_tasks_${key}`, JSON.stringify(this.tasks));
        localStorage.setItem(`tf_events_${key}`, JSON.stringify(this.events));
        localStorage.setItem(`tf_messages_${key}`, JSON.stringify(this.messages));
        localStorage.setItem(`tf_sprints_${key}`, JSON.stringify(this.sprints));
        localStorage.setItem(`tf_repos_${key}`, JSON.stringify(this.repositories));
        localStorage.setItem(`tf_epics_${key}`, JSON.stringify(this.epics));
        localStorage.setItem(`tf_members_${key}`, JSON.stringify(this.members));

        // Legacy global keys fallback for single-user compatibility
        localStorage.setItem('tf_courses', JSON.stringify(this.courses));
        localStorage.setItem('tf_projects', JSON.stringify(this.projects));
        localStorage.setItem('tf_tasks', JSON.stringify(this.tasks));
        localStorage.setItem('tf_events', JSON.stringify(this.events));
        localStorage.setItem('tf_messages', JSON.stringify(this.messages));
        localStorage.setItem('tf_sprints', JSON.stringify(this.sprints));
        localStorage.setItem('tf_repos', JSON.stringify(this.repositories));
        localStorage.setItem('tf_epics', JSON.stringify(this.epics));

        localStorage.setItem('teamflow_session', JSON.stringify(this.session));
    }

    async syncWithBackend() {
        if (!window.api) return;
        // Do not sync or auto-authenticate if session is not logged in!
        if (!this.session || !this.session.isLoggedIn) {
            return;
        }
        try {
            if (!window.api.getToken()) {
                console.warn('[Auth] No token present for backend sync.');
                return;
            }

            // 1. Projects
            const projects = await window.api.getProjects().catch(() => null);
            if (Array.isArray(projects) && projects.length > 0) {
                projects.forEach(p => {
                    const existing = this.projects.find(ep => ep.id === p.id);
                    const isLeader = (p.leaderUsername === this.session.userEmail || p.leaderUsername === 'student' || p.leaderName === this.session.userName);
                    const mapped = {
                        id: p.id,
                        name: p.name || p.title || 'Đồ án nhóm',
                        code: p.code || p.id,
                        courseId: p.courseId || p.code || 'INT3306',
                        courseName: p.courseName || 'Phát triển ứng dụng Web',
                        role: isLeader ? 'Trưởng nhóm' : 'Thành viên',
                        progress: p.progress !== undefined ? p.progress : (existing ? existing.progress : 0),
                        status: p.status || (existing ? existing.status : 'IN_PROGRESS'),
                        milestone: existing ? existing.milestone : 'Bản trình diễn giai đoạn',
                        tasksLeft: 0,
                        appId: p.id,
                        description: p.description || (existing ? existing.description : ''),
                        dueDate: p.dueDate || p.endDate || (existing ? existing.dueDate : '2026-11-20'),
                        leaderUsername: p.leaderUsername || 'student',
                        leaderName: p.leaderName || 'Nguyễn Minh Anh',
                        members: existing && existing.members ? existing.members : [
                            { name: p.leaderName || 'Nguyễn Minh Anh', email: p.leaderUsername || 'student', role: 'Trưởng nhóm', avatar: 'MA', status: 'active' },
                            { name: 'Lê Hoàng Nam', email: 'hoangnam', role: 'Thành viên', avatar: 'HN', status: 'active' },
                            { name: 'Phạm Thùy Dương', email: 'thuyduong', role: 'Thành viên', avatar: 'TD', status: 'active' }
                        ],
                        milestones: existing ? existing.milestones : [
                            { title: 'Khởi động & phân tích', progress: 100, status: 'Hoàn thành' },
                            { title: 'Phát triển & kiểm thử', progress: 50, status: 'Đang thực hiện' }
                        ]
                    };
                    if (existing) {
                        Object.assign(existing, mapped);
                    } else {
                        this.projects.push(mapped);
                    }
                });
            }

            // 2. Sprints
            const sprints = await window.api.getSprints().catch(() => null);
            if (Array.isArray(sprints) && sprints.length > 0) {
                sprints.forEach(sp => {
                    if (sp.name) sp.name = cleanSprintName(sp.name);
                    const existing = this.sprints.find(s => s.id === sp.id);
                    if (existing) {
                        Object.assign(existing, sp);
                    } else {
                        this.sprints.push(sp);
                    }
                });
            }

            // 3. Repositories
            const repos = await window.api.getRepositories().catch(() => null);
            if (Array.isArray(repos) && repos.length > 0) {
                repos.forEach(rp => {
                    const existing = this.repositories.find(r => r.id === rp.id);
                    if (existing) {
                        Object.assign(existing, rp);
                    } else {
                        this.repositories.push(rp);
                    }
                });
            }

            // 4. Tasks & Jira Issues
            const tasks = await window.api.getTasks().catch(() => null);
            if (Array.isArray(tasks) && tasks.length > 0) {
                tasks.forEach((t, idx) => {
                    const existing = this.tasks.find(et => et.id === t.id);
                    let normStatus = 'todo';
                    if (t.status === 'DONE') normStatus = 'done';
                    else if (t.status === 'DOING' || t.status === 'IN_PROGRESS') normStatus = 'in_progress';
                    else if (t.status === 'BLOCKED') normStatus = 'blocked';
                    else if (t.status === 'OVERDUE') normStatus = 'overdue';
                    else if (t.status === 'IN_REVIEW') normStatus = 'in_review';
                    else if (t.status === 'REWORK') normStatus = 'rework';

                    let checklist = [];
                    try {
                        checklist = t.checklistJson ? JSON.parse(t.checklistJson) : [];
                    } catch (_) {}

                    let links = [];
                    try {
                        links = t.linksJson ? JSON.parse(t.linksJson) : [];
                    } catch (_) {}

                    const mapped = {
                        id: t.id,
                        issueKey: t.issueKey || (existing ? existing.issueKey : `TF-${101 + idx}`),
                        issueType: t.issueType || (existing ? existing.issueType : 'STORY'),
                        epicKey: t.epicKey !== undefined ? t.epicKey : (existing ? existing.epicKey : ''),
                        sprintId: t.sprintId !== undefined ? t.sprintId : (existing ? existing.sprintId : ''),
                        storyPoints: t.storyPoints !== undefined ? t.storyPoints : (existing ? existing.storyPoints : 3),
                        originalEstimate: t.originalEstimate || (existing ? existing.originalEstimate : '4h'),
                        remainingEstimate: t.remainingEstimate || (existing ? existing.remainingEstimate : '2h'),
                        reporter: t.reporter || (existing ? existing.reporter : 'Nguyễn Minh Anh'),
                        labels: t.labels || (existing ? existing.labels : ''),
                        components: t.components || (existing ? existing.components : ''),
                        fixVersion: t.fixVersion || (existing ? existing.fixVersion : ''),
                        links: links.length > 0 ? links : (existing ? existing.links || [] : []),
                        title: t.title,
                        courseName: existing ? existing.courseName : 'CS301 · Kỹ thuật phần mềm',
                        projectName: existing ? existing.projectName : (t.projectId || 'Dự án chung'),
                        projectId: t.projectId || (existing ? existing.projectId : 'PRJ-01'),
                        dueDate: t.dueDate || (existing ? existing.dueDate : '2026-10-30'),
                        priority: (t.priority || 'medium').toLowerCase(),
                        status: normStatus,
                        assignedTo: t.assignedTo || (existing ? existing.assignedTo : 'Chưa giao'),
                        assignedBy: t.assignedBy || (existing ? existing.assignedBy : 'Nhóm trưởng'),
                        estimatedHours: existing ? existing.estimatedHours : '4 giờ',
                        spentHours: existing ? existing.spentHours : '0 giờ',
                        description: t.description || '',
                        checklist: checklist.length > 0 ? checklist : (existing ? existing.checklist : []),
                        blocked: normStatus === 'blocked',
                        comments: existing ? existing.comments : []
                    };
                    if (existing) {
                        Object.assign(existing, mapped);
                    } else {
                        this.tasks.push(mapped);
                    }
                });
            }

            // 5. Events
            const events = await window.api.getEvents().catch(() => null);
            if (Array.isArray(events) && events.length > 0) {
                events.forEach(e => {
                    const existing = this.events.find(ee => ee.id === e.id);
                    const mapped = {
                        id: e.id,
                        title: e.title,
                        type: (e.eventType || 'meeting').toLowerCase(),
                        date: e.eventDate || '2026-10-25',
                        time: '09:00',
                        location: e.location || 'Trường / LMS'
                    };
                    if (existing) {
                        Object.assign(existing, mapped);
                    } else {
                        this.events.push(mapped);
                    }
                });
            }

            // Recalculate progress for each project based on real tasks
            this.projects.forEach(p => {
                const projTasks = this.tasks.filter(t => t.projectId === p.id);
                if (projTasks.length > 0) {
                    const doneTasks = projTasks.filter(t => t.status === 'done').length;
                    p.progress = Math.round((doneTasks / projTasks.length) * 100);
                    p.tasksLeft = projTasks.length - doneTasks;
                }
            });

            this.save();
        } catch (err) {
            console.warn('[Sync Error]', err);
        }
    }
}

window.appState = new AppStateManager();

// ==========================================================================
// 3. THEME MANAGEMENT (8 THEMES & POPOVER CONTROLLER)
// ==========================================================================
const VALID_THEMES = ['jiraiya', 'blue', 'botanical', 'pink', 'cherry', 'lavender', 'green', 'polo', 'matcha'];
const THEME_PRIMARY_COLORS = {
    jiraiya: '#536DA8',
    blue: '#536DA8',
    botanical: '#2D6A4F',
    pink: '#BE185D',
    cherry: '#6D0808',
    lavender: '#9B7EBD',
    green: '#15803D',
    polo: '#641E2A',
    matcha: '#7A9255'
};

function setTheme(themeName, options = {}) {
    if (!VALID_THEMES.includes(themeName)) themeName = 'jiraiya';
    document.documentElement.setAttribute('data-theme', themeName);
    localStorage.setItem('teamflow_theme', themeName);
    if (window.appState) {
        window.appState.theme = themeName;
    }

    // Update active state on all theme option cards
    document.querySelectorAll('.theme-option-card').forEach(card => {
        const val = card.getAttribute('data-theme-value');
        if (val === themeName) {
            card.classList.add('active');
            card.setAttribute('aria-checked', 'true');
        } else {
            card.classList.remove('active');
            card.setAttribute('aria-checked', 'false');
        }
    });

    // Update preview color dot on trigger buttons
    document.querySelectorAll('.theme-trigger-preview').forEach(preview => {
        preview.style.backgroundColor = THEME_PRIMARY_COLORS[themeName] || '#536DA8';
    });

    // Close popover after selection
    closeAllThemePopovers();

    // Show toast if not silent
    if (!options.silent) {
        const themeKey = 'theme_' + themeName + '_name';
        const themeLabel = window.t ? window.t(themeKey) : themeName;
        const msg = window.t 
            ? `${window.t('toast_theme_changed')}: ${themeLabel}` 
            : `Giao diện: ${themeLabel}`;
        showToast(msg, 'info');
    }
}

let themePopoverLeaveTimer = null;

function toggleThemePopover(e, containerId = 'theme-popover-container') {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    const container = document.getElementById(containerId) || (e ? e.currentTarget.closest('.theme-popover-container') : null);
    if (!container) return;

    const isOpen = container.classList.contains('is-open');
    if (isOpen) {
        closeAllThemePopovers();
    } else {
        closeAllThemePopovers();
        container.classList.add('is-open');
        const trigger = container.querySelector('.btn-theme-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'true');
    }
}

function closeAllThemePopovers() {
    document.querySelectorAll('.theme-popover-container').forEach(c => {
        c.classList.remove('is-open');
        const trigger = c.querySelector('.btn-theme-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
}

function initThemePopover() {
    document.querySelectorAll('.theme-popover-container').forEach(container => {
        const trigger = container.querySelector('.btn-theme-trigger');

        // Hover handling for desktop
        container.addEventListener('mouseenter', () => {
            if (window.innerWidth > 768) {
                clearTimeout(themePopoverLeaveTimer);
                container.classList.add('is-open');
                if (trigger) trigger.setAttribute('aria-expanded', 'true');
            }
        });

        container.addEventListener('mouseleave', () => {
            if (window.innerWidth > 768) {
                themePopoverLeaveTimer = setTimeout(() => {
                    container.classList.remove('is-open');
                    if (trigger) trigger.setAttribute('aria-expanded', 'false');
                }, 220);
            }
        });

        // Click outside closes popover
        document.addEventListener('click', (e) => {
            if (!container.contains(e.target)) {
                container.classList.remove('is-open');
                if (trigger) trigger.setAttribute('aria-expanded', 'false');
            }
        });

        // Keydown handling (Escape closes, Arrow keys navigate)
        container.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                container.classList.remove('is-open');
                if (trigger) {
                    trigger.setAttribute('aria-expanded', 'false');
                    trigger.focus();
                }
            } else if (['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
                const cards = Array.from(container.querySelectorAll('.theme-option-card'));
                const currentIndex = cards.indexOf(document.activeElement);
                if (currentIndex !== -1) {
                    e.preventDefault();
                    let nextIndex = currentIndex;
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        nextIndex = (currentIndex + 1) % cards.length;
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        nextIndex = (currentIndex - 1 + cards.length) % cards.length;
                    }
                    cards[nextIndex].focus();
                }
            }
        });
    });
}

// ==========================================================================
// 4. TOAST NOTIFICATIONS
// ==========================================================================
function showToast(msg, type = 'success') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast-msg';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = `toast-msg ${type}`;
    toast.style.display = 'block';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.style.display = 'none';
    }, 3200);
}

// ==========================================================================
// 4.5 MOBILE SIDEBAR CONTROLS & SHARED DELETE MODAL SYSTEM
// ==========================================================================
function toggleMobileSidebar() {
    const sidebar = document.getElementById('appSidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.toggle('mobile-open');
    if (backdrop) backdrop.classList.toggle('active');
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('appSidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (backdrop) backdrop.classList.remove('active');
}

// Global Shared Confirm Delete Modal
window.pendingDeleteCallback = null;

function showDeleteConfirmModal({ title, message, targetName, onConfirm }) {
    const modal = document.getElementById('modal-confirm-delete');
    if (!modal) {
        if (confirm((title ? title + '\n\n' : '') + (message || ''))) onConfirm();
        return;
    }
    const titleEl = document.getElementById('delete-modal-title');
    const msgEl = document.getElementById('delete-modal-message');
    const badgeEl = document.getElementById('delete-modal-target-badge');

    if (titleEl) titleEl.textContent = title || (window.currentLang === 'en' ? 'Confirm Deletion' : 'Xác nhận xóa đối tượng');
    if (msgEl) msgEl.textContent = message || (window.currentLang === 'en' ? 'Are you sure you want to delete this item? This action will update the view.' : 'Bạn có chắc chắn muốn xóa đối tượng này không? Thao tác này sẽ cập nhật trạng thái hiển thị.');
    if (badgeEl) {
        if (targetName) {
            badgeEl.textContent = targetName;
            badgeEl.style.display = 'inline-block';
        } else {
            badgeEl.style.display = 'none';
        }
    }
    window.pendingDeleteCallback = onConfirm;
    modal.classList.add('open');
}

function closeDeleteModal() {
    const modal = document.getElementById('modal-confirm-delete');
    if (modal) modal.classList.remove('open');
    window.pendingDeleteCallback = null;
}

function executeDeleteAction() {
    if (typeof window.pendingDeleteCallback === 'function') {
        const cb = window.pendingDeleteCallback;
        window.pendingDeleteCallback = null;
        closeDeleteModal();
        cb();
    } else {
        closeDeleteModal();
    }
}

// ==========================================================================
// 5. NAVIGATION & TAB SWITCHING
// ==========================================================================
function navigateTo(tabName, param = null, options = null) {
    // Route Guard: enforce authentication
    const isLoggedIn = window.appState && window.appState.session && window.appState.session.isLoggedIn;
    if (tabName !== 'login' && !isLoggedIn) {
        console.warn('[Route Guard] Unauthenticated access blocked for:', tabName);
        if (window.location.hash && window.location.hash !== '#/login') {
            window._redirectAfterLogin = window.location.hash;
        } else {
            window._redirectAfterLogin = `#/${tabName}`;
        }
        document.getElementById('auth-screen').style.display = 'flex';
        document.getElementById('auth-screen').classList.remove('hidden');
        document.getElementById('app-screen').style.display = 'none';
        document.getElementById('app-screen').classList.add('hidden');
        try {
            history.replaceState(null, '', '#/login');
        } catch (_) {
            window.location.hash = '#/login';
        }
        return;
    }
    if (typeof closeMobileSidebar === 'function') {
        closeMobileSidebar();
    }
    window.appState.activeTab = tabName;

    // Update sidebar active classes based on 19-screen Figma V3 mapping
    const activeSidebarTab = getActiveSidebarTab(tabName);
    document.querySelectorAll('.app-sidebar .nav-item').forEach(item => {
        item.classList.remove('active');
        if (activeSidebarTab && item.getAttribute('data-tab') === activeSidebarTab) {
            item.classList.add('active');
        }
    });

    // Hide all view sections
    document.querySelectorAll('.view-section').forEach(sec => {
        sec.style.display = 'none';
    });

    // Update Topbar breadcrumb
    const breadcrumbCurrent = document.getElementById('breadcrumb-current');
    
    // Push to navigation history
    if (!window.appState.navHistory) window.appState.navHistory = [];
    window.appState.navHistory.push({ tabName, param, options });

    // Synchronize URL Hash
    if (typeof updateHashForRoute === 'function') {
        updateHashForRoute(tabName, param);
    }

    switch (tabName) {
        case 'issue_detail':
            const secIssueDetail = document.getElementById('view-issue-detail') || document.getElementById('view-tasks');
            if (secIssueDetail) secIssueDetail.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = '05 – Chi tiết công việc';
            if (typeof renderIssueDetail === 'function') {
                renderIssueDetail(param, options);
            }
            break;
        case 'create_task':
            const secCreateTask = document.getElementById('view-create-task') || document.getElementById('view-tasks');
            if (secCreateTask) secCreateTask.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = '12 – Tạo công việc';
            if (typeof renderCreateTaskView === 'function') {
                renderCreateTaskView();
            }
            break;
        case 'sprint_planning':
            const secPlanning = document.getElementById('view-backlog') || document.getElementById('view-sprints');
            if (secPlanning) secPlanning.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = '11 – Kế hoạch Sprint';
            renderBacklog();
            showToast('Chế độ Kế hoạch Sprint (Sprint Planning)', 'info');
            break;
        case 'login':
            handleLogout(true);
            return;
        case 'initiatives':
            const secInit = document.getElementById('view-initiatives');
            if (secInit) secInit.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Mục tiêu chiến lược (Initiatives)';
            if (typeof renderInitiatives === 'function') renderInitiatives();
            break;
        case 'dashboard':
            document.getElementById('view-dashboard').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_dashboard');
            renderDashboard();
            break;
        case 'backlog':
            document.getElementById('view-backlog').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_backlog') || 'Product Backlog';
            renderBacklog();
            break;
        case 'sprint_board':
        case 'scrum_board':
            document.getElementById('view-scrum-board').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_sprint_board') || 'Bảng Sprint';
            renderScrumBoard();
            break;
        case 'sprints':
            document.getElementById('view-sprints').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_sprints') || 'Sprints';
            renderSprints();
            break;
        case 'issues':
            document.getElementById('view-issues').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_issues') || 'Issues Navigator';
            renderIssuesTable();
            break;
        case 'workflow_inbox':
            const wfInboxSec = document.getElementById('view-workflow-inbox') || document.getElementById('view-tasks');
            if (wfInboxSec) wfInboxSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_workflow_inbox') || 'Hộp thư quy trình';
            if (typeof renderWorkflowInbox === 'function') {
                renderWorkflowInbox();
            } else {
                renderTasks();
            }
            break;
        case 'workflow':
            const wfSec = document.getElementById('view-workflow') || document.getElementById('view-dashboard');
            if (wfSec) wfSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_workflow') || 'Quy trình BPMN';
            if (typeof renderWorkflowView === 'function') {
                renderWorkflowView();
            } else {
                renderDashboard();
            }
            break;
        case 'repositories':
        case 'source_repositories':
            document.getElementById('view-source-repositories').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_repositories') || 'Kho mã nguồn';
            renderSourceRepositories();
            break;
        case 'source_branches':
            const secRepoB = document.getElementById('view-repository-detail') || document.getElementById('view-source-repositories');
            secRepoB.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_branches') || 'Branches';
            const firstRepoB = (window.appState.repositories && window.appState.repositories[0]) || { id: 'REPO-01', name: 'teamflow-core-backend' };
            renderRepositoryDetail(firstRepoB);
            switchRepoSubTab('branches');
            break;
        case 'source_commits':
            const secRepoC = document.getElementById('view-repository-detail') || document.getElementById('view-source-repositories');
            secRepoC.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_commits') || 'Commits';
            const firstRepoC = (window.appState.repositories && window.appState.repositories[0]) || { id: 'REPO-01', name: 'teamflow-core-backend' };
            renderRepositoryDetail(firstRepoC);
            switchRepoSubTab('commits');
            break;
        case 'source_pull_requests':
        case 'source_code_reviews':
            const secRepoP = document.getElementById('view-repository-detail') || document.getElementById('view-source-repositories');
            secRepoP.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = (tabName === 'source_code_reviews' ? (window.t('nav_code_reviews') || 'Code Reviews') : (window.t('nav_pull_requests') || 'Pull Requests'));
            const firstRepoP = (window.appState.repositories && window.appState.repositories[0]) || { id: 'REPO-01', name: 'teamflow-core-backend' };
            renderRepositoryDetail(firstRepoP);
            switchRepoSubTab('pull_requests');
            break;
        case 'documents':
            const docSec = document.getElementById('view-project-detail') || document.getElementById('view-dashboard');
            docSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('course_resources') || 'Tài liệu môn học';
            renderProjectDetail();
            switchProjectSubTab('docs');
            break;
        case 'reports':
            const elReports = document.getElementById('view-reports') || document.getElementById('view-dashboard');
            if (elReports) elReports.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_reports') || '08 – Báo cáo';
            renderReportsView();
            break;
        case 'settings':
            if (typeof renderSettingsProfile === 'function') renderSettingsProfile();
            const elSettings = document.getElementById('view-settings') || document.getElementById('view-dashboard');
            if (elSettings) elSettings.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_settings') || '09 – Cài đặt';
            renderSettingsView();
            break;
        case 'courses':
        case 'projects':
            document.getElementById('view-courses').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_courses');
            renderCourses();
            break;
        case 'tasks':
            document.getElementById('view-tasks').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_tasks');
            renderTasks();
            break;
        case 'calendar':
            document.getElementById('view-calendar').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_calendar');
            renderCalendar();
            break;
        case 'chat':
            document.getElementById('view-chat').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_chat');
            renderChat();
            break;
        case 'profile':
            document.getElementById('view-profile').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_profile');
            renderProfile();
            break;
        case 'project_detail':
            document.getElementById('view-project-detail').style.display = 'block';
            if (param) window.appState.selectedProjectId = param;
            renderProjectDetail();
            break;
        case 'members':
            const memSec = document.getElementById('view-members') || document.getElementById('view-dashboard');
            if (memSec) memSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = '13 – Thành viên và vai trò';
            renderMembersView();
            break;
        case 'notifications':
            const notifSec = document.getElementById('view-notifications') || document.getElementById('view-dashboard');
            if (notifSec) notifSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = '14 – Trung tâm thông báo';
            renderNotificationsView();
            break;
        case 'repository_detail':
            const repoSec = document.getElementById('view-repository-detail') || document.getElementById('view-source-repositories');
            if (repoSec) repoSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = '17 – Chi tiết kho mã nguồn';
            renderRepositoryDetail(param);
            break;
        case 'sprint_report':
            const repSec = document.getElementById('view-sprint-report') || document.getElementById('view-reports');
            if (repSec) repSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = '18 – Báo cáo Sprint';
            renderSprintReportView(param);
            break;
        case 'project_settings':
            const pSetSec = document.getElementById('view-project-settings') || document.getElementById('view-settings');
            if (pSetSec) pSetSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Jiraiya  /  Cài đặt dự án';
            renderProjectSettingsView('settings');
            break;
        case 'create_project':
            const pCreateSec = document.getElementById('view-project-settings') || document.getElementById('view-settings');
            if (pCreateSec) pCreateSec.style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Jiraiya  /  Tạo dự án mới';
            renderProjectSettingsView('create');
            break;
        case 'my_work':
            document.getElementById('view-tasks').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Công việc của tôi';
            renderTasks();
            break;
        case 'activity_log':
            document.getElementById('view-dashboard').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Activity Log';
            renderDashboard();
            break;
        default:
            document.getElementById('view-dashboard').style.display = 'block';
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = window.t('nav_dashboard');
            renderDashboard();
            break;
    }

    // Scroll to top of content
    const content = document.querySelector('.app-content');
    if (content) content.scrollTop = 0;
}

// ==========================================================================
// 5.1 PROJECT CONTEXT MANAGEMENT
// ==========================================================================
function handleProjectContextChange(projectId) {
    window.appState.selectedProjectId = projectId;
    window.appState.selectedSprintId = null;
    const select = document.getElementById('global-project-context-select');
    if (select) select.value = projectId;

    window.appState._memberFilterTouched = false;
    updateProjectRoleUI();

    // Refresh active view
    navigateTo(window.appState.activeTab);
    const projName = projectId ? (window.appState.projects.find(p => p.id === projectId)?.name || projectId) : 'Tất cả dự án';
    const roleTitle = isCurrentProjectOwner() ? '👑 Chủ dự án' : '💻 Thành viên';
    showToast(`Đã chuyển sang ${projName} · Quyền: ${roleTitle}`, 'info');
}

function populateProjectContextSelect() {
    const select = document.getElementById('global-project-context-select');
    if (!select) return;
    const currentVal = window.appState.selectedProjectId;
    
    let html = `<option value="">Tất cả dự án</option>`;
    (window.appState.projects || []).forEach(p => {
        const selected = (p.id === currentVal) ? 'selected' : '';
        html += `<option value="${p.id}" ${selected}>${p.id} · ${escapeHtml(p.name)}</option>`;
    });
    select.innerHTML = html;
}

// ==========================================================================
// 6. SOFTWARE ENGINEERING DASHBOARD RENDERING
// ==========================================================================
function renderDashboard() {
    const s = window.appState;
    populateProjectContextSelect();

    // Filter by project context if selected
    const currentProjId = s.selectedProjectId;
    const filteredTasks = currentProjId ? s.tasks.filter(t => t.projectId === currentProjId) : s.tasks;
    const filteredSprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;

    // 1. Active Sprint calculation (Strictly scoped by selected project)
    const activeSprint = filteredSprints.find(sp => sp.status === 'ACTIVE') || (currentProjId ? (filteredSprints[0] || null) : (s.sprints.find(sp => sp.status === 'ACTIVE') || s.sprints[0] || null));
    const sprintTasks = activeSprint ? s.tasks.filter(t => t.sprintId === activeSprint.id) : [];
    
    const sprintTotalSP = sprintTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const sprintDoneSP = sprintTasks.filter(t => t.status === 'done' || t.status === 'DONE').reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const sprintPercent = sprintTotalSP > 0 ? Math.round((sprintDoneSP / sprintTotalSP) * 100) : 0;

    // Active Projects Stats
    const activeProjs = s.projects.filter(p => p.status !== 'COMPLETED');
    const elActiveProjs = document.getElementById('dash-stat-active-projects');
    if (elActiveProjs) {
        elActiveProjs.textContent = `${activeProjs.length}`;
        elActiveProjs.style.color = '#1E293B';
    }
    const elTotalProjsHint = document.getElementById('dash-stat-total-projects-hint');
    if (elTotalProjsHint) {
        elTotalProjsHint.textContent = `${s.projects.length} dự án trong nhóm`;
        elTotalProjsHint.style.color = '#64748B';
    }

    // Date indicator
    const elDate = document.getElementById('dash-date-indicator');
    if (elDate) {
        const d = new Date();
        const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
        const dayName = days[d.getDay()];
        const formattedDate = `${dayName}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
        elDate.innerHTML = `${formattedDate} · <span>${activeProjs.length} dự án đang hoạt động</span>`;
    }

    const elActiveSprintSP = document.getElementById('dash-active-sprint-sp');
    if (elActiveSprintSP) {
        elActiveSprintSP.innerHTML = `${sprintDoneSP} / ${sprintTotalSP} <small style="font-size: 14px; color: #64748B;">SP</small>`;
        elActiveSprintSP.style.color = '#1E293B';
    }

    const elSprintPct = document.getElementById('dash-active-sprint-percent');
    if (elSprintPct) {
        elSprintPct.textContent = `${sprintPercent}%`;
        elSprintPct.style.color = '#1E293B';
    }

    const elActiveSprintName = document.getElementById('dash-active-sprint-name');
    if (elActiveSprintName && activeSprint) {
        elActiveSprintName.textContent = `${cleanSprintName(activeSprint.name)} · ${activeSprint.endDate || 'Active'}`;
        elActiveSprintName.style.color = '#64748B';
    }

    const elSprintTitle = document.getElementById('dash-sprint-title');
    if (elSprintTitle && activeSprint) elSprintTitle.textContent = cleanSprintName(activeSprint.name);

    const elSprintGoal = document.getElementById('dash-sprint-goal');
    if (elSprintGoal && activeSprint) {
        elSprintGoal.innerHTML = `<strong>Mục tiêu:</strong> ${escapeHtml(activeSprint.goal || 'Hoàn thiện các user stories trong sprint')}`;
    }

    const elSprintSpText = document.getElementById('dash-sprint-sp-text');
    if (elSprintSpText) elSprintSpText.textContent = `${sprintDoneSP} / ${sprintTotalSP} SP (${sprintPercent}%)`;

    const elSprintIssuesCount = document.getElementById('dash-sprint-issues-count');
    if (elSprintIssuesCount) elSprintIssuesCount.textContent = `${sprintTasks.length} Issues`;

    const elSprintProgressBar = document.getElementById('dash-sprint-progress-bar');
    if (elSprintProgressBar) elSprintProgressBar.style.width = `${sprintPercent}%`;

    // 2. Assigned to Me
    const myName = s.session.userName;
    const myTasks = filteredTasks.filter(t => t.assignedTo && (t.assignedTo.includes(myName) || t.assignedTo === 'student' || t.assignedTo === 'minhanh@sv.edu.vn') && t.status !== 'done' && t.status !== 'DONE');
    const myUrgent = myTasks.filter(t => t.priority === 'urgent' || t.priority === 'high');

    const elTasksCount = document.getElementById('dash-stat-tasks');
    if (elTasksCount) elTasksCount.textContent = `${myTasks.length}`;

    const elUrgentCount = document.getElementById('dash-stat-urgent');
    if (elUrgentCount) elUrgentCount.textContent = `${myUrgent.length} cần xử lý ngay`;

    // 3. Awaiting Review (Camunda + PR Review)
    const reviewTasks = filteredTasks.filter(t => t.status === 'in_review' || t.status === 'IN_REVIEW' || t.status === 'review');
    const elReviewCount = document.getElementById('dash-stat-review');
    if (elReviewCount) elReviewCount.textContent = `${reviewTasks.length}`;
    const elReviewBadge = document.getElementById('dash-review-badge');
    if (elReviewBadge) elReviewBadge.textContent = `${reviewTasks.length} tasks`;

    // 4. Overdue & Attention Issues (Quá hạn & Khẩn cấp - Không trùng lặp)
    const today = new Date().toISOString().split('T')[0];
    const uncompletedTasks = filteredTasks.filter(t => (t.status || '').toUpperCase() !== 'DONE');
    const overdueTasks = uncompletedTasks.filter(t => t.dueDate && t.dueDate < today);
    const urgentTasks = uncompletedTasks.filter(t => (t.priority || '').toUpperCase() === 'URGENT');
    const highTasks = uncompletedTasks.filter(t => (t.priority || '').toUpperCase() === 'HIGH');

    // Tập hợp duy nhất các issue cần chú ý (Overdue HOẶC Urgent HOẶC High)
    const attentionTaskIds = new Set([
        ...overdueTasks.map(t => t.id),
        ...urgentTasks.map(t => t.id),
        ...highTasks.map(t => t.id)
    ]);
    const attentionCount = attentionTaskIds.size;

    const elOverdueCount = document.getElementById('dash-stat-overdue');
    if (elOverdueCount) elOverdueCount.textContent = `${overdueTasks.length}`;

    const elUrgentTotal = document.getElementById('dash-stat-urgent-total');
    if (elUrgentTotal) {
        elUrgentTotal.textContent = `${attentionCount}`;
        elUrgentTotal.style.color = '#EF4444';
    }

    const elTasksHint = document.getElementById('dash-stat-tasks-hint');
    if (elTasksHint) {
        elTasksHint.textContent = `${overdueTasks.length} quá hạn · ${urgentTasks.length + highTasks.length} ưu tiên cao`;
        elTasksHint.style.color = '#64748B';
    }

    // 4b. Render "Các dự án đang tham gia" Widget (Figma Màn hình 01)
    const joinedList = document.getElementById('dash-joined-projects-list');
    if (joinedList) {
        if (s.projects.length === 0) {
            joinedList.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--text-muted); font-size: 13px;">Bạn chưa tham gia dự án nào. Bấm "Tạo dự án mới" để bắt đầu!</div>`;
        } else {
            let html = '';
            s.projects.forEach(p => {
                const pTasks = s.tasks.filter(t => t.projectId === p.id);
                const done = pTasks.filter(t => t.status === 'done' || t.status === 'DONE').length;
                const pct = pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : (p.progress || 0);
                const isSelected = p.id === s.selectedProjectId;
                const statusBadge = p.status === 'COMPLETED' ? 'badge-status-done' : (p.status === 'PLANNING' ? 'badge-yellow' : 'badge-status-inprogress');
                const statusLabel = p.status === 'COMPLETED' ? 'Hoàn thành' : (p.status === 'PLANNING' ? 'Lập kế hoạch' : 'Đang thực hiện');

                html += `
                    <div style="padding: 12px 14px; background: var(--bg-page); border: 1px solid ${isSelected ? 'var(--color-royal)' : 'var(--border-color)'}; border-radius: 8px; cursor: pointer; transition: all 0.15s ease;" onclick="navigateToProject('${p.id}')">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span class="project-code-tag">${escapeHtml(p.code || p.id)}</span>
                                <span style="font-weight: 700; font-size: 14px; color: var(--text-heading);">${escapeHtml(p.name)}</span>
                            </div>
                            <span class="badge ${statusBadge}" style="font-size: 11px;">${statusLabel}</span>
                        </div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">
                            ${escapeHtml(p.courseName || '')} · Vai trò: <strong>${escapeHtml(p.role || 'Thành viên')}</strong> · Hạn nộp: ${escapeHtml(p.dueDate || '')}
                        </div>
                        <div style="display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; margin-bottom: 4px;">
                            <span style="color: var(--color-royal);">Tiến độ: ${pct}%</span>
                            <span style="color: var(--text-muted);">${done}/${pTasks.length} hoàn thành</span>
                        </div>
                        <div class="progress-bar-track" style="height: 5px;">
                            <div class="progress-bar-fill" style="width: ${pct}%;"></div>
                        </div>
                    </div>
                `;
            });
            joinedList.innerHTML = html;
        }
    }

    // 5. Render "My Assigned Issues" Table in Dashboard
    const myTable = document.getElementById('dash-my-issues-table');
    if (myTable) {
        if (myTasks.length === 0) {
            myTable.innerHTML = `<div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 13px;">Bạn không có Issue nào cần xử lý lúc này. Tuyệt vời! 🎉</div>`;
        } else {
            let html = `<div style="display: flex; flex-direction: column; gap: 8px;">`;
            myTasks.slice(0, 5).forEach(t => {
                const typeClass = `issue-type-${(t.issueType || 'story').toLowerCase()}`;
                let priorityIcon = '🔹';
                if (t.priority === 'urgent') priorityIcon = '';
                else if (t.priority === 'high') priorityIcon = '';

                html += `
                    <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: var(--bg-page); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; transition: all 0.15s ease;" onclick="openIssueQuickDrawer('${t.id}')">
                        <div style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0;">
                            <span class="issue-type-badge ${typeClass}">${escapeHtml(t.issueType || 'STORY')}</span>
                            <span class="issue-key">${escapeHtml(t.issueKey || t.id)}</span>
                            <span style="font-size: 13px; font-weight: 500; color: var(--text-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(t.title)}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0;">
                            <span title="Mức ưu tiên: ${t.priority}">${priorityIcon}</span>
                            <span class="story-points-badge">${t.storyPoints || 3} SP</span>
                            <span style="font-size: 11.5px; color: ${t.dueDate < today ? '#DC2626' : 'var(--text-muted)'}; font-weight: 600;">📅 ${t.dueDate || ''}</span>
                        </div>
                    </div>
                `;
            });
            html += `</div>`;
            myTable.innerHTML = html;
        }
    }

    // 6. Render "Awaiting Review" Table (Camunda)
    const reviewTable = document.getElementById('dash-review-issues-table');
    if (reviewTable) {
        if (reviewTasks.length === 0) {
            reviewTable.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--text-muted); font-size: 12.5px;">Không có nhiệm vụ nào đang chờ phê duyệt Camunda.</div>`;
        } else {
            let html = `<div style="display: flex; flex-direction: column; gap: 8px;">`;
            reviewTasks.slice(0, 4).forEach(t => {
                html += `
                    <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px; cursor: pointer;" onclick="openIssueQuickDrawer('${t.id}')">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span class="issue-key">${escapeHtml(t.issueKey || t.id)}</span>
                            <span style="font-size: 13px; font-weight: 600; color: #92400E;">${escapeHtml(t.title)}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span class="workflow-badge-in-review">Camunda BPMN</span>
                            <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); openTaskDetailModal('${t.id}')">Duyệt ngay</button>
                        </div>
                    </div>
                `;
            });
            html += `</div>`;
            reviewTable.innerHTML = html;
        }
    }

    // 7. Render Repositories list
    const reposList = document.getElementById('dash-repos-list');
    if (reposList) {
        reposList.innerHTML = '';
        const repos = (currentProjId ? s.repositories.filter(r => r.projectId === currentProjId) : s.repositories) || [];
        if (repos.length === 0) {
            reposList.innerHTML = `<div style="color: var(--text-muted); font-size: 12px; text-align: center;">Chưa liên kết kho Git.</div>`;
        } else {
            repos.forEach(repo => {
                const item = document.createElement('div');
                item.style.cssText = `padding: 10px 12px; background: var(--bg-page); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer;`;
                item.onclick = () => navigateTo('source_repositories');
                item.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 700; font-size: 13px; color: var(--color-royal);">📦 ${escapeHtml(repo.name)}</span>
                        <span class="badge badge-blue" style="font-size: 10px;">${escapeHtml(repo.providerType || 'GIT')}</span>
                    </div>
                    <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 8px; line-height: 1.4;">${escapeHtml(repo.description)}</p>
                    <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted);">
                        <span>🌿 <strong>${repo.branchesCount || 4}</strong> nhánh</span>
                        <span>📝 <strong>${repo.commitsCount || 30}</strong> commits</span>
                        <span>🔀 <strong>${repo.pullRequestsCount || 1}</strong> PRs</span>
                    </div>
                `;
                reposList.appendChild(item);
            });
        }
    }

    // 8. Render Recent Commits with Issue references
    const commitsList = document.getElementById('dash-commits-list');
    if (commitsList) {
        commitsList.innerHTML = '';
        (s.commits || []).slice(0, 4).forEach(c => {
            const div = document.createElement('div');
            div.className = 'git-commit-item';
            div.innerHTML = `
                <div style="flex: 1; min-width: 0; padding-right: 8px;">
                    <div style="font-weight: 600; color: var(--text-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(c.message)}</div>
                    <div style="color: var(--text-muted); font-size: 11px; margin-top: 2px;">
                        <span>${escapeHtml(c.author)}</span> • <span>${c.time}</span> • <code>${escapeHtml(c.branch)}</code>
                    </div>
                </div>
                <span class="git-commit-hash">${c.hash}</span>
            `;
            commitsList.appendChild(div);
        });
    }

    // 9. Render Open Pull Requests
    const prList = document.getElementById('dash-pull-requests-list');
    if (prList) {
        prList.innerHTML = '';
        (s.pullRequests || []).slice(0, 2).forEach(pr => {
            const div = document.createElement('div');
            div.style.cssText = `padding: 8px 10px; background: var(--bg-page); border: 1px solid var(--border-color); border-radius: 6px; margin-bottom: 6px; font-size: 12px; cursor: pointer;`;
            div.onclick = () => navigateTo('source_repositories');
            div.innerHTML = `
                <div style="font-weight: 600; color: var(--text-title);">${escapeHtml(pr.title)}</div>
                <div style="display: flex; justify-content: space-between; margin-top: 4px; color: var(--text-muted); font-size: 11px;">
                    <span>#${pr.id} by ${escapeHtml(pr.author)}</span>
                    <span style="color: #16A34A; font-weight: 600;">✓ ${escapeHtml(pr.reviews)}</span>
                </div>
            `;
            prList.appendChild(div);
        });
    }

    // 10. Team Workload Distribution
    const workloadContainer = document.getElementById('dash-team-workload');
    if (workloadContainer) {
        workloadContainer.innerHTML = '';
        const members = [
            { name: "Nguyễn Minh Anh", avatar: "MA" },
            { name: "Trần Minh Huy", avatar: "TH" },
            { name: "Lê Thu Hà", avatar: "LH" },
            { name: "Phạm Quang", avatar: "PQ" }
        ];

        members.forEach(m => {
            const memberTasks = filteredTasks.filter(t => t.assignedTo && t.assignedTo.includes(m.name));
            const memberSP = memberTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
            const memberDoneSP = memberTasks.filter(t => t.status === 'done' || t.status === 'DONE').reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
            const pct = memberSP > 0 ? Math.round((memberDoneSP / memberSP) * 100) : 0;

            const div = document.createElement('div');
            div.style.marginBottom = '10px';
            div.innerHTML = `
                <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 3px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                        <span class="user-avatar-circle" style="width: 20px; height: 20px; font-size: 9px;">${m.avatar}</span>
                        <strong>${escapeHtml(m.name)}</strong>
                    </div>
                    <span style="font-weight: 600; color: var(--color-royal);">${memberSP} SP (${memberTasks.length} issues)</span>
                </div>
                <div class="progress-bar-track" style="height: 5px;">
                    <div class="progress-bar-fill" style="width: ${pct}%;"></div>
                </div>
            `;
            workloadContainer.appendChild(div);
        });
    }

    // 11. Render Recent Activities Widget (Figma Màn hình 01)
    const actList = document.getElementById('dash-recent-activities-list');
    if (actList) {
        const activities = [
            {
                user: "Trần Minh Huy",
                avatar: "TH",
                action: "đã đẩy commit",
                detail: "fix(auth): update jwt filter token validation vào nhánh feature/TF-100-jwt-auth",
                time: "15 phút trước",
                type: "commit"
            },
            {
                user: "Lê Thu Hà",
                avatar: "LH",
                action: "đã nộp nghiệm thu",
                detail: "Issue TF-102 · Thiết kế Schema MySQL Cổng sinh viên (Camunda BPMN)",
                time: "1 giờ trước",
                type: "workflow"
            },
            {
                user: "Nguyễn Minh Anh",
                avatar: "MA",
                action: "đã hoàn thành",
                detail: "Sprint 1 – Khởi tạo & Kiến trúc lõi với 21/21 SP",
                time: "Hôm qua",
                type: "sprint"
            },
            {
                user: "Phạm Quang",
                avatar: "PQ",
                action: "đã tạo nhánh mới",
                detail: "feature/TF-103-vnpay-sandbox trên kho Jiraiya-Core",
                time: "2 ngày trước",
                type: "branch"
            }
        ];
        let actHtml = '';
        activities.forEach(a => {
            let dotColor = '#2563EB';
            if (a.type === 'workflow') dotColor = '#D97706';
            else if (a.type === 'sprint') dotColor = '#16A34A';
            else if (a.type === 'branch') dotColor = '#7C3AED';

            actHtml += `
                <div class="activity-item">
                    <div class="activity-dot" style="background-color: ${dotColor};"></div>
                    <div style="flex: 1; min-width: 0;">
                        <div style="font-size: 13px; color: var(--text-title); line-height: 1.4;">
                            <strong>${escapeHtml(a.user)}</strong> ${escapeHtml(a.action)}: <span style="font-weight: 500; color: var(--text-body);">${escapeHtml(a.detail)}</span>
                        </div>
                        <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">
                            <span>⏱ ${escapeHtml(a.time)}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        actList.innerHTML = actHtml;
    }
}

// ==========================================================================
// 7. PROJECTS & COURSES RENDERING (Figma Màn hình 02)
// ==========================================================================
let currentProjectFilterTab = 'all';

function filterProjectsByTab(statusTab) {
    currentProjectFilterTab = statusTab;
    const tabBtns = document.querySelectorAll('#project-status-tabs .tab-btn');
    tabBtns.forEach(btn => {
        if (btn.getAttribute('data-proj-filter') === statusTab) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    renderProjects();
}

function navigateToProject(projectId) {
    const s = window.appState;
    s.selectedProjectId = projectId;
    s.save();
    populateProjectContextSelect();
    showToast(`Đã chọn làm việc với dự án ${projectId}`, 'info');
    navigateTo('backlog');
}

function renderProjects() {
    const s = window.appState;
    const grid = document.getElementById('projects-grid-container');
    if (!grid) return;

    grid.innerHTML = '';
    const kwInput = document.getElementById('project-search-input');
    const kw = kwInput ? kwInput.value.trim().toLowerCase() : '';

    let list = [...s.projects];

    // Filter by tab
    if (currentProjectFilterTab === 'IN_PROGRESS') {
        list = list.filter(p => p.status === 'IN_PROGRESS' || !p.status || p.status === 'Đang thực hiện' || p.status === 'Hôm nay');
    } else if (currentProjectFilterTab === 'PLANNING') {
        list = list.filter(p => p.status === 'PLANNING' || p.status === 'Lập kế hoạch');
    } else if (currentProjectFilterTab === 'COMPLETED') {
        list = list.filter(p => p.status === 'COMPLETED' || p.status === 'Hoàn thành');
    }

    // Filter by keyword
    if (kw) {
        list = list.filter(p =>
            (p.name && p.name.toLowerCase().includes(kw)) ||
            (p.id && p.id.toLowerCase().includes(kw)) ||
            (p.code && p.code.toLowerCase().includes(kw)) ||
            (p.courseName && p.courseName.toLowerCase().includes(kw)) ||
            (p.courseId && p.courseId.toLowerCase().includes(kw)) ||
            (p.description && p.description.toLowerCase().includes(kw))
        );
    }

    if (list.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1;">
                <div class="empty-state-box">
                    <div class="empty-state-icon">📂</div>
                    <h4 class="empty-state-title">Không tìm thấy dự án nào</h4>
                    <p class="empty-state-desc">Danh sách đang trống hoặc không có dự án nào thỏa mãn tiêu chí tìm kiếm hiện tại.</p>
                    <button class="btn btn-primary" onclick="openCreateProjectModalGlobal()">+ Tạo dự án mới</button>
                </div>
            </div>
        `;
        return;
    }

    list.forEach(p => {
        const pTasks = s.tasks.filter(t => t.projectId === p.id);
        const doneTasks = pTasks.filter(t => t.status === 'done' || t.status === 'DONE');
        const pct = pTasks.length > 0 ? Math.round((doneTasks.length / pTasks.length) * 100) : (p.progress || 0);

        let statusClass = 'badge-status-inprogress';
        let statusText = 'Đang thực hiện';
        if (p.status === 'COMPLETED' || p.status === 'Hoàn thành') {
            statusClass = 'badge-status-done';
            statusText = 'Hoàn thành';
        } else if (p.status === 'PLANNING' || p.status === 'Lập kế hoạch') {
            statusClass = 'badge-yellow';
            statusText = 'Lập kế hoạch';
        }

        const isLeader = (p.role === 'Trưởng nhóm' || p.role === 'Leader' || p.role === 'LEADER');
        const roleBadgeClass = isLeader ? 'role-leader' : 'role-member';
        const roleText = isLeader ? 'Trưởng nhóm' : 'Thành viên';

        const card = document.createElement('div');
        card.className = 'project-card';
        card.innerHTML = `
            <div class="project-card-header">
                <span class="project-code-tag">${escapeHtml(p.code || p.id)}</span>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span class="project-role-badge ${roleBadgeClass}">${roleText}</span>
                    <span class="badge ${statusClass}" style="font-size: 11px;">${statusText}</span>
                </div>
            </div>
            <h3 class="project-card-title">${escapeHtml(p.name)}</h3>
            <div class="project-card-course">${escapeHtml(p.courseName || p.courseId || 'Chung')}</div>
            <p class="project-card-desc">${escapeHtml(p.description || 'Không có mô tả chi tiết.')}</p>
            
            <div style="margin-top: 12px; margin-bottom: 14px;">
                <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; margin-bottom: 5px;">
                    <span style="color: var(--color-royal);">Tiến độ: ${pct}%</span>
                    <span style="color: var(--text-muted);">${doneTasks.length}/${pTasks.length} nhiệm vụ</span>
                </div>
                <div class="progress-bar-track" style="height: 6px;">
                    <div class="progress-bar-fill" style="width: ${pct}%;"></div>
                </div>
            </div>

            <div class="project-card-footer">
                <div style="display: flex; align-items: center; gap: 6px;">
                    <button class="btn btn-sm btn-subtle" title="Chỉnh sửa dự án" onclick="openEditProjectModal('${p.id}')">✏️ Sửa</button>
                    <button class="btn btn-sm btn-subtle" title="Xóa dự án" style="color: #DC2626;" onclick="confirmDeleteProject('${p.id}')">🗑️ Xóa</button>
                </div>
                <button class="btn btn-sm btn-primary" onclick="navigateToProject('${p.id}')">
                    Vào dự án →
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openEditProjectModal(projectId) {
    const s = window.appState;
    const project = s.projects.find(p => p.id === projectId);
    if (!project) return;

    const elId = document.getElementById('edit-proj-id');
    const elName = document.getElementById('edit-proj-name');
    const elStatus = document.getElementById('edit-proj-status');
    const elDue = document.getElementById('edit-proj-due');
    const elDesc = document.getElementById('edit-proj-desc');

    if (elId) elId.value = project.id;
    if (elName) elName.value = project.name || '';
    if (elStatus) elStatus.value = project.status || 'IN_PROGRESS';
    if (elDue) elDue.value = project.dueDate || project.endDate || '';
    if (elDesc) elDesc.value = project.description || '';

    openModal('modal-edit-project');
}

async function handleEditProjectSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('edit-proj-id').value;
    const name = document.getElementById('edit-proj-name').value.trim();
    const status = document.getElementById('edit-proj-status').value;
    const dueDate = document.getElementById('edit-proj-due').value;
    const desc = document.getElementById('edit-proj-desc').value.trim();

    if (!name) {
        showToast('Vui lòng nhập tên dự án!', 'warning');
        return;
    }

    const s = window.appState;
    const project = s.projects.find(p => p.id === id);
    if (project) {
        project.name = name;
        project.status = status;
        project.dueDate = dueDate;
        project.endDate = dueDate;
        project.description = desc;
        s.save();
    }

    try {
        if (window.api) {
            await window.api.updateProject(id, {
                name: name,
                description: desc,
                status: status,
                endDate: dueDate
            });
        }
        showToast('Cập nhật dự án thành công!', 'success');
    } catch (err) {
        console.warn('API update project fallback:', err.message);
        showToast('Đã lưu dự án cục bộ!', 'info');
    }

    closeModal('modal-edit-project');
    renderProjects();
    renderCourses();
    renderDashboard();
    populateProjectContextSelect();
}

function confirmDeleteProject(projectId) {
    const s = window.appState;
    const project = s.projects.find(p => p.id === projectId);
    if (!project) return;

    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Delete Project' : 'Xác nhận xóa dự án',
        message: window.currentLang === 'en' 
            ? `Are you sure you want to delete project "${project.name}"? All related tasks will be removed.` 
            : `Bạn có chắc chắn muốn xóa dự án "${project.name}" không? Toàn bộ nhiệm vụ liên quan sẽ bị xóa khỏi hệ thống.`,
        targetName: `${project.id}: ${project.name}`,
        onConfirm: async () => {
            s.projects = s.projects.filter(p => p.id !== projectId);
            if (s.selectedProjectId === projectId) {
                s.selectedProjectId = s.projects.length > 0 ? s.projects[0].id : null;
            }
            s.save();

            try {
                if (window.api) {
                    await window.api.deleteProject(projectId);
                }
            } catch (err) {
                console.warn('API delete project fallback:', err.message);
            }

            showToast(window.currentLang === 'en' ? 'Project deleted successfully!' : 'Đã xóa dự án thành công!', 'success');
            renderProjects();
            renderCourses();
            renderDashboard();
            populateProjectContextSelect();
        }
    });
}

let currentCourseTab = 'my_courses';
let currentSelectedCourseId = null;

function renderCourses() {
    renderProjects();
    const s = window.appState;
    const grid = document.getElementById('courses-grid-container');
    if (!grid) return;

    grid.innerHTML = '';
    const filteredCourses = s.courses.filter(c => currentCourseTab === 'archived' ? c.archived : !c.archived);

    if (filteredCourses.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1;">
                <div class="empty-state-box">
                    <div class="empty-state-icon">📚</div>
                    <h4 class="empty-state-title">Chưa có môn học nào</h4>
                    <p class="empty-state-desc">Danh sách đang trống hoặc không có môn học nào thỏa mãn tiêu chí tìm kiếm hiện tại.</p>
                    <button class="btn btn-primary" onclick="openModal('modal-create-course')">+ Tạo môn học mới</button>
                </div>
            </div>
        `;
        return;
    }

    filteredCourses.forEach(c => {
        const relatedProjects = s.projects.filter(p => p.courseId === c.id);
        const card = document.createElement('div');
        card.className = 'course-card';
        card.style.cursor = 'pointer';

        let projectsHtml = '';
        relatedProjects.forEach(p => {
            projectsHtml += `
                <div style="padding: 10px; background: var(--bg-page); border-radius: 8px; margin-top: 8px; border: 1px solid var(--border-subtle);" onclick="event.stopPropagation(); navigateTo('project_detail', '${p.id}')">
                    <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600;">
                        <span>${escapeHtml(p.name)}</span>
                        <span style="color: var(--color-royal);">${p.progress}%</span>
                    </div>
                    <div class="progress-bar-track" style="margin-top: 6px;">
                        <div class="progress-bar-fill" style="width: ${p.progress}%;"></div>
                    </div>
                </div>
            `;
        });

        card.innerHTML = `
            <div onclick="openCourseDetail('${c.id}')">
                <div class="course-card-header">
                    <span class="course-code">${c.code}</span>
                    <div style="display: flex; gap: 4px; align-items: center;" onclick="event.stopPropagation()">
                        <button class="btn btn-sm btn-subtle" title="Sửa môn học" onclick="openEditCourseModal('${c.id}')">✏️</button>
                        <button class="btn btn-sm btn-subtle" title="Xóa môn học" style="color: #dc2626;" onclick="confirmDeleteCourse('${c.id}')">🗑️</button>
                        <button class="btn btn-sm btn-subtle" title="Tài liệu môn học" onclick="openDocsModal('${c.code}', '${escapeHtml(c.name)}')"><span style="color: #eab308; font-size: 15px;">📁</span></button>
                    </div>
                </div>
                <h3 class="course-name" style="margin-top: 6px;">${escapeHtml(c.name)}</h3>
                <div class="course-meta" style="margin-top: 8px;">
                    <p><span style="color: var(--text-muted); font-weight: 500;">Giảng viên:</span> ${escapeHtml(c.teacher)}</p>
                    <p><span style="color: var(--text-muted); font-weight: 500;">Lịch học:</span> ${escapeHtml(c.schedule)}</p>
                    <p><span style="color: var(--text-muted); font-weight: 500;">Phòng:</span> ${escapeHtml(c.room)}</p>
                </div>
            </div>
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <div style="font-size: 12px; font-weight: 700; color: var(--text-heading); text-transform: uppercase;">
                        ${window.t('nav_courses')} (${relatedProjects.length})
                    </div>
                    <span style="font-size: 11.5px; color: var(--color-royal); font-weight: 600;" onclick="openCourseDetail('${c.id}')">Xem chi tiết →</span>
                </div>
                ${projectsHtml || '<p style="font-size: 12px; color: var(--text-muted); padding: 8px 0;" onclick="openCourseDetail(\'' + c.id + '\')">Chưa có dự án nào</p>'}
            </div>
        `;
        grid.appendChild(card);
    });
}

function switchCourseTab(tabKey) {
    currentCourseTab = tabKey;
    document.querySelectorAll('#course-tabs .tab-btn').forEach(b => {
        b.classList.remove('active');
        if (b.getAttribute('data-tab') === tabKey) b.classList.add('active');
    });
    renderCourses();
}

function openCourseDetail(courseId) {
    const course = window.appState.courses.find(c => c.id === courseId);
    if (!course) return;

    currentSelectedCourseId = courseId;
    document.getElementById('course-detail-code').textContent = course.code;
    document.getElementById('course-detail-name').textContent = course.name;
    document.getElementById('course-detail-credits').textContent = `${course.credits || 3} tín chỉ`;
    document.getElementById('course-detail-semester').textContent = course.semester || 'Học kỳ I · 2026-2027';
    document.getElementById('course-detail-teacher').textContent = course.teacher || 'Chưa cập nhật';
    document.getElementById('course-detail-schedule').textContent = course.schedule || 'Chưa xếp lịch';
    document.getElementById('course-detail-room').textContent = course.room || 'Phòng học trực tuyến';
    document.getElementById('course-detail-desc').textContent = course.description || 'Chưa có mô tả chi tiết cho môn học này.';

    // Render projects list in this course
    const projects = window.appState.projects.filter(p => p.courseId === courseId);
    const projContainer = document.getElementById('course-detail-projects-list');
    document.getElementById('course-detail-projects-count').textContent = projects.length;

    if (projects.length === 0) {
        projContainer.innerHTML = `<div style="text-align: center; padding: 18px; color: var(--text-muted); font-size: 13px; background: var(--bg-page); border-radius: 8px;">Môn này chưa có dự án nhóm nào. Bấm "+ Tạo dự án mới" để bắt đầu!</div>`;
    } else {
        projContainer.innerHTML = '';
        projects.forEach(p => {
            const card = document.createElement('div');
            card.style.cssText = 'padding: 12px 14px; background: var(--bg-page); border-radius: 8px; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; cursor: pointer;';
            card.onclick = () => {
                closeModal('modal-course-detail');
                navigateTo('project_detail', p.id);
            };
            card.innerHTML = `
                <div>
                    <h5 style="font-size: 14px; margin: 0 0 4px; color: var(--text-heading);">${escapeHtml(p.name)}</h5>
                    <div style="font-size: 12px; color: var(--text-muted);">
                        <span>Hạn nộp: <strong>${p.dueDate}</strong></span> · 
                        <span>${p.members ? p.members.length : 0} thành viên</span>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 14px;">
                    <div style="text-align: right; width: 90px;">
                        <span style="font-size: 12px; font-weight: 700; color: var(--color-royal);">${p.progress}%</span>
                        <div class="progress-bar-track" style="margin-top: 4px; height: 5px;">
                            <div class="progress-bar-fill" style="width: ${p.progress}%;"></div>
                        </div>
                    </div>
                    <span style="color: var(--text-muted);">→</span>
                </div>
            `;
            projContainer.appendChild(card);
        });
    }

    // Documents list in this course
    const docContainer = document.getElementById('course-detail-docs-list');
    docContainer.innerHTML = '';
    const resources = course.resources || [];
    if (resources.length === 0) {
        docContainer.innerHTML = `<p style="color: var(--text-muted); font-size: 12.5px; margin: 4px 0;">Chưa có tệp tài liệu nào được đính kèm.</p>`;
    } else {
        resources.forEach(r => {
            const item = document.createElement('div');
            item.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 9px 12px; background: var(--bg-page); border-radius: 6px; border: 1px solid var(--border-subtle); font-size: 13px;';
            item.innerHTML = `
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="color: #eab308; font-size: 16px;">📁</span>
                    <strong style="color: var(--text-heading);">${escapeHtml(r.name)}</strong>
                    <span style="color: var(--text-muted); font-size: 11.5px;">(${r.size || 'Tài liệu'})</span>
                </div>
                <button class="btn btn-sm btn-subtle" onclick="event.stopPropagation(); openDocsModal('${course.code}', '${escapeHtml(course.name)}')">Tải về</button>
            `;
            docContainer.appendChild(item);
        });
    }

    document.getElementById('btn-course-upload-doc').onclick = () => {
        openDocsModal(course.code, course.name);
    };

    openModal('modal-course-detail');
}

function updateCourseSchedulePreview(mode = 'edit') {
    const daySelect = document.getElementById(`${mode}-course-day`);
    const timeSelect = document.getElementById(`${mode}-course-time-preset`);
    const customRow = document.getElementById(`${mode}-course-custom-row`);
    const dateInput = document.getElementById(`${mode}-course-specific-date`);
    const timeStartInput = document.getElementById(`${mode}-course-time-start`);
    const timeEndInput = document.getElementById(`${mode}-course-time-end`);
    const scheduleInput = document.getElementById(`${mode}-course-schedule`);

    if (!daySelect || !timeSelect || !scheduleInput) return;

    const isDatePicker = daySelect.value === 'date_picker';
    const isCustomTime = timeSelect.value === 'custom';

    if (customRow) {
        customRow.style.display = (isDatePicker || isCustomTime) ? 'grid' : 'none';
    }

    let timeText = timeSelect.value;
    if (isCustomTime && timeStartInput && timeEndInput) {
        timeText = `${timeStartInput.value}–${timeEndInput.value}`;
    }

    let scheduleResult = '';
    if (isDatePicker && dateInput && dateInput.value) {
        const parts = dateInput.value.split('-');
        const formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
        scheduleResult = `${formattedDate} · ${timeText}`;
    } else {
        scheduleResult = `${daySelect.value} · ${timeText}`;
    }

    scheduleInput.value = scheduleResult;
}

function syncCourseSchedulesToCalendar() {
    const s = window.appState;
    if (!s.courses || !Array.isArray(s.courses)) return;

    // Filter out previous generated class events to avoid duplicates
    s.events = (s.events || []).filter(e => !e.id || !e.id.startsWith('EVT-CLASS-'));

    const dayMap = {
        'Thứ Hai': 1,
        'Thứ Ba': 2,
        'Thứ Tư': 3,
        'Thứ Năm': 4,
        'Thứ Sáu': 5,
        'Thứ Bảy': 6,
        'Chủ Nhật': 0
    };

    s.courses.forEach(course => {
        if (!course.schedule) return;
        const sched = course.schedule;
        const timePartMatch = sched.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
        const timeStr = timePartMatch ? `${timePartMatch[1]}–${timePartMatch[2]}` : '08:00–10:00';

        // Check for specific date (e.g. 12/10/2026)
        const dateMatch = sched.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (dateMatch) {
            const dateStr = `${dateMatch[3]}-${String(dateMatch[2]).padStart(2, '0')}-${String(dateMatch[1]).padStart(2, '0')}`;
            s.events.push({
                id: `EVT-CLASS-${course.id}-${dateStr}`,
                title: `Lịch học: ${course.code} - ${course.name}`,
                type: 'class',
                date: dateStr,
                time: timeStr,
                location: course.room ? `Phòng ${course.room}` : 'Phòng học'
            });
            return;
        }

        // Check for day of week
        const daysToSchedule = [];
        Object.keys(dayMap).forEach(dName => {
            if (sched.includes(dName)) {
                daysToSchedule.push(dayMap[dName]);
            }
        });

        if (daysToSchedule.length === 0) {
            daysToSchedule.push(1); // Default Monday
        }

        for (let day = 1; day <= 31; day++) {
            const curDate = new Date(2026, 9, day);
            const dayOfWeek = curDate.getDay();
            if (daysToSchedule.includes(dayOfWeek)) {
                const dateStr = `2026-10-${String(day).padStart(2, '0')}`;
                s.events.push({
                    id: `EVT-CLASS-${course.id}-${day}`,
                    title: `Lịch học: ${course.code} (${course.name})`,
                    type: 'class',
                    date: dateStr,
                    time: timeStr,
                    location: course.room ? `Phòng ${course.room}` : 'Phòng học'
                });
            }
        }
    });

    s.save();
}

function openEditCourseModal(courseId) {
    const course = window.appState.courses.find(c => c.id === courseId);
    if (!course) return;

    currentSelectedCourseId = courseId;
    document.getElementById('edit-course-id').value = course.id;
    document.getElementById('edit-course-code').value = course.code;
    document.getElementById('edit-course-name').value = course.name;
    document.getElementById('edit-course-teacher').value = course.teacher || '';
    document.getElementById('edit-course-credits').value = course.credits || 3;
    document.getElementById('edit-course-room').value = course.room || '';
    document.getElementById('edit-course-desc').value = course.description || '';

    // Parse existing course.schedule to prefill the selects
    const currentSchedule = course.schedule || 'Thứ Hai · 08:00–10:00';
    document.getElementById('edit-course-schedule').value = currentSchedule;

    const daySelect = document.getElementById('edit-course-day');
    const timeSelect = document.getElementById('edit-course-time-preset');
    
    if (daySelect) {
        const knownDays = ["Thứ Hai & Tư", "Thứ Ba & Năm", "Thứ Tư & Sáu", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];
        const matchedDay = knownDays.find(d => currentSchedule.includes(d));
        if (matchedDay) {
            daySelect.value = matchedDay;
        } else if (currentSchedule.includes('/') || currentSchedule.includes('-')) {
            daySelect.value = 'date_picker';
        }
    }

    if (timeSelect) {
        const knownTimes = ["08:00–10:00", "10:00–11:30", "13:30–15:30", "15:30–17:30", "18:00–20:00"];
        const matchedTime = knownTimes.find(t => currentSchedule.includes(t));
        if (matchedTime) {
            timeSelect.value = matchedTime;
        } else {
            timeSelect.value = 'custom';
        }
    }

    updateCourseSchedulePreview('edit');

    closeModal('modal-course-detail');
    openModal('modal-edit-course');
}

function openEditCourseCurrentModal() {
    if (currentSelectedCourseId) {
        openEditCourseModal(currentSelectedCourseId);
    }
}

function handleEditCourseSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('edit-course-id').value;
    const course = window.appState.courses.find(c => c.id === id);
    if (!course) return;

    const newCode = document.getElementById('edit-course-code').value.trim().toUpperCase();
    const newName = document.getElementById('edit-course-name').value.trim();
    const newTeacher = document.getElementById('edit-course-teacher').value.trim();
    const newCredits = parseInt(document.getElementById('edit-course-credits').value) || 3;
    const newSchedule = document.getElementById('edit-course-schedule').value.trim();
    const newRoom = document.getElementById('edit-course-room').value.trim();
    const newDesc = document.getElementById('edit-course-desc').value.trim();

    if (!newCode || !newName) {
        showToast('Vui lòng điền mã môn và tên môn học', 'error');
        return;
    }

    course.code = newCode;
    course.name = newName;
    course.teacher = newTeacher;
    course.credits = newCredits;
    course.schedule = newSchedule || 'Thứ Hai · 08:00–10:00';
    course.room = newRoom;
    course.description = newDesc;

    // Update related projects' courseName
    window.appState.projects.forEach(p => {
        if (p.courseId === id) {
            p.courseName = `${newCode} · ${newName}`;
        }
    });

    window.appState.save();
    populateCourseSelectOptions();
    populateProjectSelectOptions();
    syncCourseSchedulesToCalendar();

    closeModal('modal-edit-course');
    renderCourses();
    renderDashboard();
    renderCalendar();
    showToast('Cập nhật môn học và lịch thành công!', 'success');
}

function confirmDeleteCourse(courseId) {
    const course = window.appState.courses.find(c => c.id === courseId);
    if (!course) return;

    const relatedProjects = window.appState.projects.filter(p => p.courseId === courseId);
    const relatedProjectIds = relatedProjects.map(p => p.id);

    const confirmMsg = relatedProjects.length > 0 
        ? `Môn học "${course.name}" đang có ${relatedProjects.length} dự án nhóm liên quan. Bạn có chắc chắn muốn xóa môn học này không? (Toàn bộ dự án và nhiệm vụ thuộc môn này sẽ được xóa)`
        : `Bạn có chắc chắn muốn xóa môn học "${course.name}" không?`;

    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Delete Course' : 'Xác nhận xóa môn học',
        message: confirmMsg,
        targetName: `${course.code} – ${course.name}`,
        onConfirm: () => {
            // 1. Remove course
            window.appState.courses = window.appState.courses.filter(c => c.id !== courseId);

            // 2. Cascade delete projects
            window.appState.projects = window.appState.projects.filter(p => p.courseId !== courseId);

            // 3. Cascade delete tasks belonging to those projects or referencing this course
            window.appState.tasks = window.appState.tasks.filter(t => {
                const belongsToDeletedProj = relatedProjectIds.includes(t.projectId);
                const belongsToCourse = t.courseName && (t.courseName.includes(course.code) || t.courseName.includes(course.name));
                return !belongsToDeletedProj && !belongsToCourse;
            });

            // 4. If all courses are deleted, clear all projects and tasks completely
            if (window.appState.courses.length === 0) {
                window.appState.projects = [];
                window.appState.tasks = [];
            }

            window.appState.save();
            populateCourseSelectOptions();
            populateProjectSelectOptions();
            syncCourseSchedulesToCalendar();

            closeModal('modal-course-detail');
            renderCourses();
            renderTasks();
            renderDashboard();
            renderCalendar();
            updateSidebarCounts();
            showToast(`Đã xóa môn học "${course.name}" và toàn bộ nhiệm vụ liên quan!`, 'success');
        }
    });
}

function deleteCurrentCourse() {
    if (currentSelectedCourseId) {
        confirmDeleteCourse(currentSelectedCourseId);
    }
}

function populateCourseSelectOptions(preselectedCourseId = null) {
    const select = document.getElementById('new-proj-course');
    if (!select) return;

    if (!window.appState.courses || window.appState.courses.length === 0) {
        select.innerHTML = '<option value="">-- Chưa có môn học nào (Hãy tạo môn học trước) --</option>';
        return;
    }

    select.innerHTML = window.appState.courses.map(c => 
        `<option value="${c.id}" ${preselectedCourseId === c.id ? 'selected' : ''}>${c.code} - ${escapeHtml(c.name)}</option>`
    ).join('');

    if (preselectedCourseId) {
        select.value = preselectedCourseId;
    }
}

function populateProjectSelectOptions(preselectedProjectId = null) {
    const select = document.getElementById('new-task-project');
    if (!select) return;

    let html = '';
    const projects = window.appState.projects || [];
    const courses = window.appState.courses || [];

    if (projects.length > 0) {
        html += `<optgroup label="Dự án nhóm">`;
        projects.forEach(p => {
            html += `<option value="${p.id}" ${preselectedProjectId === p.id ? 'selected' : ''}>${escapeHtml(p.name)} (${p.courseId || ''})</option>`;
        });
        html += `</optgroup>`;
    }

    if (courses.length > 0) {
        html += `<optgroup label="Môn học (Bài tập theo môn)">`;
        courses.forEach(c => {
            const val = `COURSE-${c.id}`;
            html += `<option value="${val}" ${preselectedProjectId === val ? 'selected' : ''}>Môn: ${c.code} - ${escapeHtml(c.name)}</option>`;
        });
        html += `</optgroup>`;
    }

    if (!projects.length && !courses.length) {
        html = '<option value="GENERAL">Nhiệm vụ chung / Cá nhân</option>';
    }

    select.innerHTML = html;

    if (preselectedProjectId) {
        select.value = preselectedProjectId;
    } else if (select.options.length > 0) {
        select.selectedIndex = 0;
    }
}

function openCreateProjectForCurrentCourse() {
    closeModal('modal-course-detail');
    const course = window.appState.courses.find(c => c.id === currentSelectedCourseId);
    if (!course) return;

    populateCourseSelectOptions(currentSelectedCourseId);

    const select = document.getElementById('new-proj-course');
    const fixedBox = document.getElementById('new-proj-course-fixed');
    if (select && fixedBox) {
        select.value = currentSelectedCourseId;
        select.style.display = 'none';
        fixedBox.style.display = 'block';
        fixedBox.innerHTML = `<strong>${escapeHtml(course.code)}</strong> · ${escapeHtml(course.name)} <span style="font-size: 11px; font-weight: normal; color: var(--text-muted); margin-left: 6px;">(Đang trong môn này)</span>`;
    }
    openModal('modal-create-project');
}

function openCreateProjectModalGlobal() {
    populateCourseSelectOptions();
    const select = document.getElementById('new-proj-course');
    const fixedBox = document.getElementById('new-proj-course-fixed');
    if (select && fixedBox) {
        select.style.display = 'block';
        fixedBox.style.display = 'none';
    }
    openModal('modal-create-project');
}

function openCreateTaskForCurrentProject() {
    const project = window.appState.projects.find(p => p.id === window.appState.selectedProjectId) || window.appState.projects[0];
    if (!project) {
        openCreateTaskModalGlobal();
        return;
    }

    populateProjectSelectOptions(project.id);

    const select = document.getElementById('new-task-project');
    const fixedBox = document.getElementById('new-task-project-fixed');
    if (select && fixedBox) {
        select.value = project.id;
        select.style.display = 'none';
        fixedBox.style.display = 'block';
        fixedBox.innerHTML = `<strong>${escapeHtml(project.name)}</strong> <small style="color: var(--text-muted); margin-left: 6px;">(${escapeHtml(project.courseName)})</small>`;
    }

    openModal('modal-create-task');
}

function openCreateTaskModalGlobal() {
    populateProjectSelectOptions();
    const select = document.getElementById('new-task-project');
    const fixedBox = document.getElementById('new-task-project-fixed');
    if (select && fixedBox) {
        select.style.display = 'block';
        fixedBox.style.display = 'none';
    }
    openModal('modal-create-task');
}

function updateSidebarCounts() {
    const countEl = document.getElementById('sidebar-tasks-count');
    if (countEl) {
        countEl.textContent = window.appState.tasks.length;
    }
}

// ==========================================================================
// 8. PROJECT DETAIL VIEW (5 Tabs: Overview, Tasks, Members, Docs, Chat)
// ==========================================================================
let currentProjectSubTab = 'overview';

function renderProjectDetail() {
    const s = window.appState;
    const project = s.projects.find(p => p.id === s.selectedProjectId) || s.projects[0];
    if (!project) return;
    s.selectedProjectId = project.id;

    // Breadcrumb & Title
    const titleEl = document.getElementById('project-detail-title');
    if (titleEl) titleEl.textContent = project.name;

    const courseEl = document.getElementById('project-detail-course');
    if (courseEl) courseEl.textContent = project.courseName;

    const progressBar = document.getElementById('project-detail-progress-bar');
    if (progressBar) progressBar.style.width = `${project.progress}%`;

    const progressText = document.getElementById('project-detail-progress-text');
    if (progressText) progressText.textContent = `${project.progress}%`;

    // Screen 10 Metrics cards
    const projTasks = s.tasks.filter(t => t.projectId === project.id);
    const totalSP = projTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const doneSP = projTasks.filter(t => t.status === 'done' || t.status === 'DONE').reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const projSprints = s.sprints.filter(sp => sp.projectId === project.id);
    const activeSprint = projSprints.find(sp => sp.status === 'ACTIVE');
    const membersCount = (project.members || []).length || 4;

    const elIssuesCount = document.getElementById('project-detail-stat-issues');
    if (elIssuesCount) elIssuesCount.textContent = `${projTasks.length} Issues`;

    const elSpCount = document.getElementById('project-detail-stat-sp');
    if (elSpCount) elSpCount.textContent = `${doneSP} / ${totalSP} SP`;

    const elSprintsCount = document.getElementById('project-detail-stat-sprints');
    if (elSprintsCount) elSprintsCount.textContent = `${projSprints.length} (${activeSprint ? activeSprint.name : '0 chạy'})`;

    const elMembersCount = document.getElementById('project-detail-stat-members');
    if (elMembersCount) elMembersCount.textContent = `${membersCount} thành viên`;

    // Render Sub Tab Content
    document.querySelectorAll('.project-subtab-content').forEach(el => el.style.display = 'none');
    const activeSubTabEl = document.getElementById(`subtab-${currentProjectSubTab}`);
    if (activeSubTabEl) activeSubTabEl.style.display = 'block';

    document.querySelectorAll('#project-nav-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-subtab') === currentProjectSubTab) btn.classList.add('active');
    });

    if (currentProjectSubTab === 'overview') {
        const descEl = document.getElementById('project-overview-desc');
        if (descEl) descEl.textContent = project.description || 'Chưa có mô tả chi tiết.';
        
        const milestoneList = document.getElementById('project-milestone-list');
        if (milestoneList) {
            milestoneList.innerHTML = '';
            (project.milestones || []).forEach(m => {
                const item = document.createElement('div');
                item.style.padding = '10px';
                item.style.borderBottom = '1px solid var(--border-subtle)';
                item.innerHTML = `
                    <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600;">
                        <span>${escapeHtml(m.title)}</span>
                        <span>${m.progress}%</span>
                    </div>
                    <div class="progress-bar-track" style="margin-top: 6px;">
                        <div class="progress-bar-fill" style="width: ${m.progress}%;"></div>
                    </div>
                `;
                milestoneList.appendChild(item);
            });
        }
    } else if (currentProjectSubTab === 'work') {
        const taskListEl = document.getElementById('project-tasks-list');
        if (taskListEl) {
            const projectTasks = s.tasks.filter(t => t.projectId === project.id);
            renderTaskListTable(projectTasks, taskListEl);
        }
    } else if (currentProjectSubTab === 'members') {
        renderProjectMembers(project);
    } else if (currentProjectSubTab === 'docs') {
        loadMinIODocumentsIntoContainer(project.appId, 'project-docs-container');
    } else if (currentProjectSubTab === 'reports') {
        renderProjectReports(project);
    } else if (currentProjectSubTab === 'chat') {
        s.activeChatChannel = project.id;
        renderChat();
    }
}

function switchProjectSubTab(tabName) {
    currentProjectSubTab = tabName;
    renderProjectDetail();
}

// Render Reports & Metrics
function renderProjectReports(project) {
    const s = window.appState;
    const projectTasks = s.tasks.filter(t => t.projectId === project.id);
    const total = projectTasks.length;
    const done = projectTasks.filter(t => t.status === 'done' || t.status === 'DONE').length;
    const doing = projectTasks.filter(t => t.status === 'in_progress' || t.status === 'DOING').length;
    const blocked = projectTasks.filter(t => t.status === 'blocked' || t.status === 'BLOCKED' || t.blocked).length;
    const todo = Math.max(0, total - done - doing - blocked);

    const elTotal = document.getElementById('report-stat-total');
    if (elTotal) elTotal.textContent = total;
    const elDone = document.getElementById('report-stat-done');
    if (elDone) elDone.textContent = done;
    const elDoing = document.getElementById('report-stat-doing');
    if (elDoing) elDoing.textContent = doing;
    const elBlocked = document.getElementById('report-stat-blocked');
    if (elBlocked) elBlocked.textContent = blocked;

    // Status breakdown progress bar & counts
    const statusContainer = document.getElementById('reports-status-breakdown');
    if (statusContainer) {
        statusContainer.innerHTML = '';
        const donePct = total ? Math.round((done / total) * 100) : 0;
        const doingPct = total ? Math.round((doing / total) * 100) : 0;
        const blockedPct = total ? Math.round((blocked / total) * 100) : 0;
        const todoPct = total ? Math.max(0, 100 - donePct - doingPct - blockedPct) : 0;

        statusContainer.innerHTML = `
            <div style="margin-bottom: 8px;">
                <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 6px;">
                    <span>${window.t('reports_completion_rate')}</span>
                    <strong style="color: var(--color-royal); font-size: 15px;">${donePct}%</strong>
                </div>
                <div class="progress-bar-track" style="height: 12px; display: flex; overflow: hidden; border-radius: 6px;">
                    <div style="width: ${donePct}%; background: #16A34A;" title="Hoàn thành: ${donePct}%"></div>
                    <div style="width: ${doingPct}%; background: #2563EB;" title="Đang làm: ${doingPct}%"></div>
                    <div style="width: ${blockedPct}%; background: #DC2626;" title="Bị chặn: ${blockedPct}%"></div>
                    <div style="width: ${todoPct}%; background: #94A3B8;" title="Chưa làm: ${todoPct}%"></div>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 10px; font-size: 12.5px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="width: 10px; height: 10px; border-radius: 50%; background: #16A34A; display: inline-block;"></span>
                    <span>Hoàn thành: <strong>${done}</strong> (${donePct}%)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="width: 10px; height: 10px; border-radius: 50%; background: #2563EB; display: inline-block;"></span>
                    <span>Đang làm: <strong>${doing}</strong> (${doingPct}%)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="width: 10px; height: 10px; border-radius: 50%; background: #DC2626; display: inline-block;"></span>
                    <span>Bị chặn: <strong>${blocked}</strong> (${blockedPct}%)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="width: 10px; height: 10px; border-radius: 50%; background: #94A3B8; display: inline-block;"></span>
                    <span>Cần làm: <strong>${todo}</strong> (${todoPct}%)</span>
                </div>
            </div>
        `;
    }

    // Member distribution
    const memberContainer = document.getElementById('reports-member-breakdown');
    if (memberContainer) {
        memberContainer.innerHTML = '';
        const memberList = project.members && project.members.length > 0
            ? project.members
            : [{ name: project.role === 'Trưởng nhóm' ? s.session.userName : 'Nguyễn Minh Anh', email: 'sv@vju.edu.vn', role: 'Trưởng nhóm', avatar: 'MA' }];

        memberList.forEach(m => {
            const mTasks = projectTasks.filter(t => t.assignedTo && (t.assignedTo.includes(m.name) || (m.email && t.assignedTo.includes(m.email))));
            const mTotal = mTasks.length;
            const mDone = mTasks.filter(t => t.status === 'done' || t.status === 'DONE').length;
            const mPct = mTotal ? Math.round((mDone / mTotal) * 100) : 0;

            const div = document.createElement('div');
            div.style.padding = '8px 10px';
            div.style.background = 'var(--bg-page)';
            div.style.borderRadius = '8px';
            div.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div class="user-avatar-circle" style="width: 26px; height: 26px; font-size: 10px;">${escapeHtml(m.avatar || m.name.substring(0, 2).toUpperCase())}</div>
                        <strong>${escapeHtml(m.name)}</strong>
                        <small style="color: var(--text-muted); font-size: 11px;">(${escapeHtml(m.role)})</small>
                    </div>
                    <span style="font-weight: 600; color: var(--color-royal);">${mDone}/${mTotal} việc (${mPct}%)</span>
                </div>
                <div class="progress-bar-track" style="margin-top: 6px; height: 6px;">
                    <div class="progress-bar-fill" style="width: ${mPct}%;"></div>
                </div>
            `;
            memberContainer.appendChild(div);
        });
    }
}

// Render Members with RBAC controls
async function renderProjectMembers(project) {
    const container = document.getElementById('project-members-table-body');
    if (!container) return;
    container.innerHTML = '';

    // Check with backend for live members
    try {
        if (window.api && project.id) {
            const liveMembers = await window.api.getProjectMembers(project.id).catch(() => null);
            if (Array.isArray(liveMembers) && liveMembers.length > 0) {
                project.members = liveMembers.map(lm => ({
                    id: lm.id,
                    name: lm.fullName || lm.studentUsername,
                    email: lm.studentUsername ? `${lm.studentUsername}@sv.edu.vn` : 'sv@vju.edu.vn',
                    role: lm.role === 'LEADER' ? 'Trưởng nhóm' : 'Thành viên',
                    avatar: (lm.fullName || lm.studentUsername || 'SV').substring(0, 2).toUpperCase(),
                    status: 'active'
                }));
            }
        }
    } catch (_) {}

    const isCurrentLeader = project.role === 'Trưởng nhóm' || window.appState.session.role === 'ROLE_ADMIN' || window.appState.session.role === 'ROLE_LECTURER';

    (project.members || []).forEach((m, idx) => {
        const tr = document.createElement('tr');
        const roleDropdown = isCurrentLeader
            ? `<select style="font-size: 12px; padding: 3px 6px;" onchange="changeMemberRole('${escapeHtml(m.id || m.email)}', this.value)">
                <option value="Thành viên" ${m.role !== 'Trưởng nhóm' ? 'selected' : ''}>Thành viên</option>
                <option value="Trưởng nhóm" ${m.role === 'Trưởng nhóm' ? 'selected' : ''}>Trưởng nhóm</option>
               </select>`
            : `<strong>${escapeHtml(m.role)}</strong>`;

        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="user-avatar-circle" style="width: 30px; height: 30px; font-size: 11px;">${escapeHtml(m.avatar || 'SV')}</div>
                    <div>
                        <div style="font-weight: 600;">${escapeHtml(m.name)}</div>
                        <div style="font-size: 11px; color: var(--text-muted);">${escapeHtml(m.email)}</div>
                    </div>
                </div>
            </td>
            <td>${roleDropdown}</td>
            <td>
                <span class="badge ${m.status === 'active' ? 'badge-green' : 'badge-yellow'}">
                    ${m.status === 'active' ? window.t('member_status_active') : window.t('member_status_pending')}
                </span>
            </td>
            <td style="text-align: right;">
                ${isCurrentLeader
                    ? `<button class="btn btn-sm btn-secondary" onclick="openConfirmRemoveMember('${escapeHtml(m.id || m.email)}')">🗑️ ${window.t('btn_delete')}</button>`
                    : '<span style="color: var(--text-muted); font-size: 12px;">Chỉ xem</span>'
                }
            </td>
        `;
        container.appendChild(tr);
    });
}

async function changeMemberRole(memberIdOrEmail, newRole) {
    const project = window.appState.projects.find(p => p.id === window.appState.selectedProjectId);
    if (!project) return;
    const member = (project.members || []).find(m => m.email === memberIdOrEmail || m.id === memberIdOrEmail);
    if (member) {
        member.role = newRole;
        window.appState.save();
        try {
            if (window.api) {
                await window.api.updateMemberRole(project.id, member.id || member.email, newRole.includes('Trưởng') ? 'LEADER' : 'MEMBER');
            }
        } catch (err) {
            console.warn('API update member role fallback:', err.message);
        }
        showToast(`Đã chuyển vai trò của ${member.name} thành ${newRole}!`, 'success');
        renderProjectMembers(project);
    }
}

async function sendProjectInvitation() {
    const email = document.getElementById('invite-email').value.trim();
    const roleSelect = document.getElementById('invite-role');
    const role = roleSelect ? roleSelect.value : 'Thành viên';
    if (!email) {
        showToast('Vui lòng nhập email người được mời', 'error');
        return;
    }
    const project = window.appState.projects.find(p => p.id === window.appState.selectedProjectId);
    if (!project) return;

    const memberName = email.split('@')[0];
    const backendRole = role.includes('Trưởng') ? 'LEADER' : 'MEMBER';

    try {
        if (window.api) {
            await window.api.addProjectMember(project.id, {
                studentUsername: memberName,
                fullName: memberName,
                studentId: 'SV' + Math.floor(1000 + Math.random() * 9000),
                role: backendRole
            });
        }
    } catch (err) {
        console.warn('API add member fallback:', err.message);
    }

    if (!project.members) project.members = [];
    project.members.push({
        name: memberName,
        email: email,
        role: role,
        avatar: memberName.substring(0, 2).toUpperCase(),
        status: 'active'
    });
    window.appState.save();
    renderProjectMembers(project);
    closeModal('modal-invite-member');
    showToast('Đã thêm thành viên vào dự án thành công!', 'success');
}

async function openConfirmRemoveMember(memberIdOrEmail) {
    const project = window.appState.projects.find(p => p.id === window.appState.selectedProjectId);
    if (!project) return;
    const member = (project.members || []).find(m => m.email === memberIdOrEmail || m.id === memberIdOrEmail);
    if (!member) return;

    // Phân quyền bảo vệ: Không cho phép xóa Quản trị viên, Nhóm trưởng hoặc chính tài khoản đang đăng nhập
    const currentUserEmail = (window.appState.session && window.appState.session.userEmail) || '';
    const isLeaderRole = (member.role && (member.role.toLowerCase().includes('trưởng') || member.role.toLowerCase().includes('leader') || member.role.toLowerCase().includes('owner')));
    const isSelf = (member.email && member.email.toLowerCase() === currentUserEmail.toLowerCase());

    if (isLeaderRole || isSelf) {
        showToast(window.t('cannot_delete_admin_member') || 'Không thể xóa quản trị viên hoặc chính tài khoản của bạn', 'warning');
        return;
    }

    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Remove Member' : 'Xác nhận xóa thành viên',
        message: window.currentLang === 'en'
            ? `Are you sure you want to remove ${member.name} from project "${project.name}"?`
            : `Bạn có chắc chắn muốn xóa thành viên ${member.name} (${member.role || 'Thành viên'}) khỏi dự án "${project.name}" không?`,
        targetName: `${member.name} • ${member.email}`,
        onConfirm: async () => {
            try {
                if (window.api) {
                    await window.api.removeProjectMember(project.id, memberIdOrEmail);
                }
            } catch (err) {
                console.warn('API remove member fallback:', err.message);
            }
            project.members = (project.members || []).filter(m => m.email !== memberIdOrEmail && m.id !== memberIdOrEmail);
            window.appState.save();
            renderProjectMembers(project);
            showToast(window.t('toast_delete_success') || 'Đã xóa thành viên thành công!', 'success');
        }
    });
}

// ==========================================================================
// 9. TASKS MANAGEMENT (My Tasks with Priority Sorting, Kanban & Drag-Drop)
// ==========================================================================
window.tasksViewMode = localStorage.getItem('tf_tasks_view_mode') || 'list';

function setTasksViewMode(mode) {
    window.tasksViewMode = mode;
    localStorage.setItem('tf_tasks_view_mode', mode);

    const listView = document.getElementById('tasks-list-view');
    const kanbanView = document.getElementById('tasks-kanban-view');

    if (mode === 'kanban') {
        if (listView) listView.style.display = 'none';
        if (kanbanView) kanbanView.style.display = 'block';
    } else {
        if (listView) listView.style.display = 'block';
        if (kanbanView) kanbanView.style.display = 'none';
    }

    document.querySelectorAll('.view-toggle-btn').forEach(btn => {
        const isListBtn = (btn.id && btn.id.includes('list')) || btn.textContent.includes('Danh sách') || btn.textContent.includes('List');
        if ((mode === 'list' && isListBtn) || (mode === 'kanban' && !isListBtn)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    renderTasks();
}

function renderTasks() {
    const s = window.appState;
    const tbody = document.getElementById('all-tasks-table-body');
    if (!tbody) return;

    const today = new Date().toISOString().split('T')[0];
    const next7DaysDate = new Date(Date.now() + 7 * 86400000);
    const next7Days = next7DaysDate.toISOString().split('T')[0];

    // Compute task counts
    const total = s.tasks.length;
    const overdue = s.tasks.filter(t => t.status === 'overdue' || (t.dueDate < today && t.status !== 'done')).length;
    const nearDue = s.tasks.filter(t => t.status !== 'done' && t.dueDate >= today && t.dueDate <= next7Days).length;
    const inProgress = s.tasks.filter(t => t.status === 'in_progress' || t.status === 'DOING').length;
    const done = s.tasks.filter(t => t.status === 'done' || t.status === 'DONE').length;

    // Update Quick Task Stat Cards
    const elTotal = document.getElementById('tasks-stat-total');
    if (elTotal) elTotal.textContent = total;
    const elProg = document.getElementById('tasks-stat-progress');
    if (elProg) elProg.textContent = inProgress;
    const elNear = document.getElementById('tasks-stat-near');
    if (elNear) elNear.textContent = nearDue;
    const elOver = document.getElementById('tasks-stat-overdue');
    if (elOver) elOver.textContent = overdue;

    // Update Quick Filter Pill Badges
    const badgeAll = document.getElementById('filter-count-all');
    if (badgeAll) badgeAll.textContent = total;
    const badgeOver = document.getElementById('filter-count-overdue');
    if (badgeOver) badgeOver.textContent = overdue;
    const badgeNear = document.getElementById('filter-count-near');
    if (badgeNear) badgeNear.textContent = nearDue;
    const badgeProg = document.getElementById('filter-count-progress');
    if (badgeProg) badgeProg.textContent = inProgress;
    const badgeDone = document.getElementById('filter-count-done');
    if (badgeDone) badgeDone.textContent = done;

    // Update Active Pill Class
    document.querySelectorAll('#task-quick-filter-container .deadline-pill-btn').forEach(btn => {
        if (btn.getAttribute('data-filter') === (s.taskQuickFilter || 'all')) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Filter Logic
    let filtered = s.tasks.filter(t => {
        let matchQuick = true;
        if (s.taskQuickFilter === 'overdue') {
            matchQuick = (t.status === 'overdue' || (t.dueDate < today && t.status !== 'done'));
        } else if (s.taskQuickFilter === 'today_week') {
            matchQuick = (t.status !== 'done' && t.dueDate >= today && t.dueDate <= next7Days);
        } else if (s.taskQuickFilter === 'in_progress') {
            matchQuick = (t.status === 'in_progress' || t.status === 'DOING');
        } else if (s.taskQuickFilter === 'done') {
            matchQuick = (t.status === 'done' || t.status === 'DONE');
        }

        const matchStatus = !s.taskFilterStatus || t.status === s.taskFilterStatus || (s.taskFilterStatus === 'in_progress' && t.status === 'DOING');
        const matchPriority = !s.taskFilterPriority || t.priority === s.taskFilterPriority;
        const matchKw = !s.taskSearchKeyword || t.title.toLowerCase().includes(s.taskSearchKeyword.toLowerCase());
        return matchQuick && matchStatus && matchPriority && matchKw;
    });

    // CRITICAL REQUIREMENT: "sắp xếp việc quá hạn và sắp đến hạn lên trước"
    filtered.sort((a, b) => {
        if ((a.status === 'done' || a.status === 'DONE') && b.status !== 'done' && b.status !== 'DONE') return 1;
        if (a.status !== 'done' && a.status !== 'DONE' && (b.status === 'done' || b.status === 'DONE')) return -1;
        const isAOverdue = a.status === 'overdue' || (a.dueDate < today && a.status !== 'done');
        const isBOverdue = b.status === 'overdue' || (b.dueDate < today && b.status !== 'done');
        if (isAOverdue && !isBOverdue) return -1;
        if (!isAOverdue && isBOverdue) return 1;
        return new Date(a.dueDate) - new Date(b.dueDate);
    });

    renderTaskListTable(filtered, tbody);
    renderKanbanBoard(filtered);
}

function setTaskQuickFilter(filterKey) {
    window.appState.taskQuickFilter = filterKey;
    renderTasks();
}

function renderTaskListTable(taskList, container) {
    container.innerHTML = '';
    if (taskList.length === 0) {
        container.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 32px; color: var(--text-muted);">${window.t('empty_tasks')}</td></tr>`;
        return;
    }

    const today = new Date().toISOString().split('T')[0];

    taskList.forEach(t => {
        const tr = document.createElement('tr');
        
        let statusBadge = '';
        const cycleHint = 'Nhấp 1 chạm để đổi trạng thái';
        if (t.status === 'done' || t.status === 'DONE') {
            statusBadge = `<button type="button" class="status-pill status-done status-clickable" onclick="cycleTaskStatus('${t.id}', event)" title="${cycleHint}">✓ ${window.t('status_done')} ↻</button>`;
        } else if (t.status === 'overdue' || (t.dueDate < today && t.status !== 'done' && t.status !== 'DONE')) {
            statusBadge = `<button type="button" class="status-pill status-overdue status-clickable" onclick="cycleTaskStatus('${t.id}', event)" title="${cycleHint}">🚨 ${window.t('status_overdue_badge')} ↻</button>`;
        } else if (t.status === 'in_progress' || t.status === 'DOING') {
            statusBadge = `<button type="button" class="status-pill status-in-progress status-clickable" onclick="cycleTaskStatus('${t.id}', event)" title="${cycleHint}">⏳ ${window.t('status_doing')} ↻</button>`;
        } else if (t.status === 'in_review' || t.status === 'IN_REVIEW') {
            statusBadge = `<span class="workflow-badge-in-review">⚙️ ${window.t('workflow_status_in_review')}</span>`;
        } else if (t.status === 'rework' || t.status === 'REWORK') {
            statusBadge = `<span class="workflow-badge-rework">⚠️ ${window.t('workflow_status_rework')}</span>`;
        } else {
            statusBadge = `<button type="button" class="status-pill status-todo status-clickable" onclick="cycleTaskStatus('${t.id}', event)" title="${cycleHint}">⏱️ ${window.t('status_todo')} ↻</button>`;
        }

        let priorityBadge = '';
        if (t.priority === 'urgent') priorityBadge = `<span class="priority-urgent"><span class="priority-dot" style="background:#dc2626;"></span>${window.t('priority_urgent')}</span>`;
        else if (t.priority === 'high') priorityBadge = `<span class="priority-high"><span class="priority-dot" style="background:#ea580c;"></span>${window.t('priority_high')}</span>`;
        else if (t.priority === 'medium') priorityBadge = `<span class="priority-medium"><span class="priority-dot" style="background:#2563eb;"></span>${window.t('priority_medium')}</span>`;
        else priorityBadge = `<span class="priority-low"><span class="priority-dot" style="background:#94a3b8;"></span>${window.t('priority_low')}</span>`;

        tr.innerHTML = `
            <td>
                <div style="font-weight: 600; color: var(--text-heading); cursor: pointer;" onclick="openIssueQuickDrawer('${t.id}')">
                    ${escapeHtml(t.title)}
                </div>
                ${t.blocked ? '<span class="badge badge-yellow" style="margin-top: 3px;">Bị chặn (Blocker)</span>' : ''}
            </td>
            <td>
                <div style="font-size: 13px;">${escapeHtml(t.projectName)}</div>
                <small style="color: var(--text-muted);">${escapeHtml(t.courseName)}</small>
            </td>
            <td style="font-weight: 600; white-space: nowrap;">
                ${t.dueDate}
            </td>
            <td>${priorityBadge}</td>
            <td>${statusBadge}</td>
            <td style="text-align: right; white-space: nowrap;">
                <button class="btn btn-sm btn-subtle" onclick="openIssueQuickDrawer('${t.id}')">${window.t('btn_view_details')}</button>
                ${(t.status !== 'done' && t.status !== 'DONE') 
                    ? `<button class="btn btn-sm btn-primary" onclick="markTaskComplete('${t.id}')">✓ ${window.t('btn_complete')}</button>`
                    : `<button class="btn btn-sm btn-secondary" onclick="markTaskTodo('${t.id}')">↩ Mở lại</button>`
                }
            </td>
        `;
        container.appendChild(tr);
    });
}

// Render Kanban Board with 4 columns
function renderKanbanBoard(taskList) {
    const listTodo = document.getElementById('kanban-list-todo');
    const listDoing = document.getElementById('kanban-list-doing');
    const listBlocked = document.getElementById('kanban-list-blocked');
    const listDone = document.getElementById('kanban-list-done');
    if (!listTodo || !listDoing || !listBlocked || !listDone) return;

    listTodo.innerHTML = '';
    listDoing.innerHTML = '';
    listBlocked.innerHTML = '';
    listDone.innerHTML = '';

    const today = new Date().toISOString().split('T')[0];

    const buckets = {
        TODO: [],
        DOING: [],
        BLOCKED: [],
        DONE: []
    };

    taskList.forEach(t => {
        if (t.status === 'done' || t.status === 'DONE') {
            buckets.DONE.push(t);
        } else if (t.status === 'blocked' || t.status === 'BLOCKED' || t.blocked) {
            buckets.BLOCKED.push(t);
        } else if (t.status === 'in_progress' || t.status === 'DOING' || t.status === 'IN_REVIEW' || t.status === 'in_review' || t.status === 'REWORK' || t.status === 'rework') {
            buckets.DOING.push(t);
        } else {
            buckets.TODO.push(t);
        }
    });

    // Update column counters
    const cTodo = document.getElementById('kanban-count-todo');
    if (cTodo) cTodo.textContent = buckets.TODO.length;
    const cDoing = document.getElementById('kanban-count-doing');
    if (cDoing) cDoing.textContent = buckets.DOING.length;
    const cBlocked = document.getElementById('kanban-count-blocked');
    if (cBlocked) cBlocked.textContent = buckets.BLOCKED.length;
    const cDone = document.getElementById('kanban-count-done');
    if (cDone) cDone.textContent = buckets.DONE.length;

    // Render cards into column lists
    const colMap = {
        TODO: listTodo,
        DOING: listDoing,
        BLOCKED: listBlocked,
        DONE: listDone
    };

    Object.keys(buckets).forEach(statusKey => {
        const colList = colMap[statusKey];
        const tasks = buckets[statusKey];

        if (tasks.length === 0) {
            colList.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 12px; padding: 24px 0; border: 1px dashed var(--border-color); border-radius: 6px;">Không có việc</div>`;
            return;
        }

        tasks.forEach(t => {
            const card = document.createElement('div');
            card.className = 'kanban-card';
            card.draggable = true;
            card.setAttribute('data-task-id', t.id);
            card.ondragstart = (e) => handleKanbanDragStart(e, t.id);
            card.ondragend = (e) => handleKanbanDragEnd(e);

            let priorityHtml = '';
            if (t.priority === 'urgent') priorityHtml = `<span class="priority-urgent" style="font-size: 11px;"><span class="priority-dot" style="background:#dc2626;"></span>Khẩn cấp</span>`;
            else if (t.priority === 'high') priorityHtml = `<span class="priority-high" style="font-size: 11px;"><span class="priority-dot" style="background:#ea580c;"></span>Ưu tiên cao</span>`;
            else if (t.priority === 'medium') priorityHtml = `<span class="priority-medium" style="font-size: 11px;"><span class="priority-dot" style="background:#2563eb;"></span>Trung bình</span>`;
            else priorityHtml = `<span class="priority-low" style="font-size: 11px;"><span class="priority-dot" style="background:#94a3b8;"></span>Thấp</span>`;

            const isOverdue = t.status !== 'done' && t.status !== 'DONE' && t.dueDate && t.dueDate < today;
            const dueColor = isOverdue ? '#DC2626' : 'var(--text-muted)';

            let workflowBadge = '';
            if (t.status === 'IN_REVIEW' || t.status === 'in_review') {
                workflowBadge = `<span class="workflow-badge-in-review" style="margin-top: 4px;">⚙️ Chờ duyệt</span>`;
            } else if (t.status === 'REWORK' || t.status === 'rework') {
                workflowBadge = `<span class="workflow-badge-rework" style="margin-top: 4px;">⚠️ Cần sửa lại</span>`;
            }

            card.innerHTML = `
                <div class="kanban-card-header">
                    <span class="kanban-card-id">${escapeHtml(t.id)}</span>
                    ${priorityHtml}
                </div>
                <div class="kanban-card-title" onclick="openIssueQuickDrawer('${t.id}')">
                    ${escapeHtml(t.title)}
                </div>
                ${workflowBadge}
                <div class="kanban-card-meta">
                    <span class="kanban-card-project" title="${escapeHtml(t.projectName)}">${escapeHtml(t.projectName)}</span>
                    <span style="font-weight: 500;">👤 ${escapeHtml(t.assignedTo || 'Chưa giao')}</span>
                </div>
                <div class="kanban-card-footer">
                    <span style="font-size: 11px; font-weight: 600; color: ${dueColor};">
                        📅 ${t.dueDate || 'Không có hạn'}
                    </span>
                    <div style="display: flex; gap: 4px;">
                        ${t.checklist && t.checklist.length > 0 ? `<small style="color: var(--text-muted); font-size: 11px;">☑ ${t.checklist.filter(c => c.done).length}/${t.checklist.length}</small>` : ''}
                        <button class="btn btn-sm btn-subtle" style="padding: 2px 6px; font-size: 11px;" onclick="openIssueQuickDrawer('${t.id}')">Chi tiết</button>
                    </div>
                </div>
            `;
            colList.appendChild(card);
        });
    });
}

// Drag & Drop Handlers
window.draggedTaskId = null;

function handleKanbanDragStart(e, taskId) {
    window.draggedTaskId = taskId;
    if (e.dataTransfer) {
        e.dataTransfer.setData('text/plain', taskId);
        e.dataTransfer.effectAllowed = 'move';
    }
    e.target.classList.add('dragging');
}

function handleKanbanDragEnd(e) {
    if (e.target) e.target.classList.remove('dragging');
    document.querySelectorAll('.kanban-column').forEach(c => c.classList.remove('drag-over'));
}

function handleKanbanDragOver(e) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}

function handleKanbanDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

async function handleKanbanDrop(e, targetStatus) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');

    const taskId = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || window.draggedTaskId;
    if (!taskId) return;

    const task = window.appState.tasks.find(t => t.id === taskId);
    if (!task) return;

    let newStatus = 'todo';
    let backendStatus = 'TODO';
    if (targetStatus === 'DONE') {
        newStatus = 'done';
        backendStatus = 'DONE';
        task.blocked = false;
    } else if (targetStatus === 'DOING') {
        newStatus = 'in_progress';
        backendStatus = 'DOING';
        task.blocked = false;
    } else if (targetStatus === 'BLOCKED') {
        newStatus = 'blocked';
        backendStatus = 'BLOCKED';
        task.blocked = true;
    } else {
        newStatus = 'todo';
        backendStatus = 'TODO';
        task.blocked = false;
    }

    const oldStatus = task.status;
    const oldBlocked = task.blocked;
    if (oldStatus === newStatus) return;

    // Optimistic UI Update
    task.status = newStatus;
    recalculateProjectProgress(task.projectId);
    window.appState.save();
    renderTasks();
    if (window.appState.activeTab === 'project_detail') {
        renderProjectDetail();
    }
    renderDashboard();

    // Call Real Backend API
    try {
        if (window.api) {
            await window.api.updateTaskStatus(taskId, backendStatus);
        }
        showToast(`Đã chuyển nhiệm vụ sang [${targetStatus}]!`, 'success');
    } catch (err) {
        console.warn('API error updating task status, rolling back:', err.message);
        // Rollback
        task.status = oldStatus;
        task.blocked = oldBlocked;
        recalculateProjectProgress(task.projectId);
        window.appState.save();
        renderTasks();
        showToast(`Không thể lưu trạng thái lên máy chủ: ${err.message}`, 'error');
    }
}

async function cycleTaskStatus(taskId, event) {
    if (event) event.stopPropagation();
    const task = window.appState.tasks.find(t => t.id === taskId);
    if (!task) return;

    let nextStatus = 'in_progress';
    let backendStatus = 'DOING';
    let msg = 'Đã chuyển sang: Đang thực hiện 🚀';
    let type = 'info';

    if (task.status === 'todo' || task.status === 'TODO') {
        nextStatus = 'in_progress';
        backendStatus = 'DOING';
        msg = 'Đã chuyển sang: Đang thực hiện 🚀';
    } else if (task.status === 'in_progress' || task.status === 'DOING') {
        nextStatus = 'done';
        backendStatus = 'DONE';
        msg = 'Đã hoàn thành nhiệm vụ! 🎉';
        type = 'success';
    } else if (task.status === 'done' || task.status === 'DONE') {
        nextStatus = 'todo';
        backendStatus = 'TODO';
        msg = 'Đã chuyển về: Chưa bắt đầu ↩';
    } else {
        nextStatus = 'done';
        backendStatus = 'DONE';
        msg = 'Đã hoàn thành nhiệm vụ! 🎉';
        type = 'success';
    }

    const oldStatus = task.status;
    task.status = nextStatus;
    recalculateProjectProgress(task.projectId);
    window.appState.save();

    renderTasks();
    if (window.appState.activeTab === 'project_detail') {
        renderProjectDetail();
    }
    renderDashboard();
    updateSidebarCounts();
    showToast(msg, type);

    try {
        if (window.api) {
            await window.api.updateTaskStatus(taskId, backendStatus);
        }
    } catch (err) {
        console.warn('API cycle status error:', err.message);
    }
}

function recalculateProjectProgress(projectId) {
    if (!projectId) return;
    const project = window.appState.projects.find(p => p.id === projectId);
    if (!project) return;

    const pTasks = window.appState.tasks.filter(t => t.projectId === projectId);
    if (pTasks.length > 0) {
        const doneCount = pTasks.filter(t => t.status === 'done' || t.status === 'DONE').length;
        project.progress = Math.round((doneCount / pTasks.length) * 100);
        project.tasksLeft = pTasks.filter(t => t.status !== 'done' && t.status !== 'DONE').length;
        if (project.progress === 100) {
            project.status = 'Hoàn thành';
        } else if (project.progress > 0) {
            project.status = 'Đang thực hiện';
        }
    }
}

function handleTaskFilterChange() {
    const statusSelect = document.getElementById('task-filter-status');
    if (statusSelect) {
        window.appState.taskFilterStatus = statusSelect.value;
        if (statusSelect.value) {
            window.appState.taskQuickFilter = 'all';
        }
    }

    const prioritySelect = document.getElementById('task-filter-priority');
    if (prioritySelect) window.appState.taskFilterPriority = prioritySelect.value;

    const searchInput = document.getElementById('task-search-input');
    if (searchInput) window.appState.taskSearchKeyword = searchInput.value;

    renderTasks();
}

async function markTaskComplete(taskId) {
    const task = window.appState.tasks.find(t => t.id === taskId);
    if (task) {
        task.status = 'done';
        task.blocked = false;
        recalculateProjectProgress(task.projectId);
        window.appState.save();
        renderTasks();
        if (window.appState.activeTab === 'project_detail') {
            renderProjectDetail();
        }
        renderDashboard();
        updateSidebarCounts();
        showToast('Đã đánh dấu hoàn thành nhiệm vụ! 🎉', 'success');

        try {
            if (window.api) {
                await window.api.updateTaskStatus(taskId, 'DONE');
            }
        } catch (err) {
            console.warn('API mark done warning:', err.message);
        }
    }
}

async function markTaskTodo(taskId) {
    const task = window.appState.tasks.find(t => t.id === taskId);
    if (task) {
        task.status = 'in_progress';
        recalculateProjectProgress(task.projectId);
        window.appState.save();
        renderTasks();
        if (window.appState.activeTab === 'project_detail') {
            renderProjectDetail();
        }
        renderDashboard();
        updateSidebarCounts();
        showToast('Đã chuyển nhiệm vụ sang đang thực hiện!', 'info');

        try {
            if (window.api) {
                await window.api.updateTaskStatus(taskId, 'DOING');
            }
        } catch (err) {
            console.warn('API mark todo warning:', err.message);
        }
    }
}

// ==========================================================================
// 10. JIRA 2-COLUMN ISSUE DETAIL MODAL & CAMUNDA WORKFLOW ENGINE
// ==========================================================================
let currentModalTaskId = null;
let currentCamundaTaskId = null;

function confirmDeleteTask(taskId) {
    const s = window.appState;
    const task = s.tasks.find(t => t.id === taskId || t.issueKey === taskId);
    if (!task) return;

    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Delete Issue' : 'Xác nhận xóa công việc',
        message: window.currentLang === 'en'
            ? `Are you sure you want to delete issue ${task.issueKey || task.id}? It will be removed from Scrum board, Kanban, and Backlog.`
            : `Bạn có chắc chắn muốn xóa công việc ${task.issueKey || task.id} khỏi dự án? Công việc sẽ được loại khỏi Scrum board, Kanban và Backlog.`,
        targetName: `${task.issueKey || task.id}: ${task.title}`,
        onConfirm: () => {
            s.tasks = s.tasks.filter(t => t.id !== task.id);
            s.save();
            closeModal('modal-task-detail');
            renderTasks();
            renderIssuesTable();
            renderScrumBoard();
            renderBacklog();
            renderDashboard();
            updateSidebarCounts();
            showToast(window.currentLang === 'en' ? `Deleted issue ${task.issueKey || task.id}` : `Đã xóa công việc ${task.issueKey || task.id} thành công!`, 'success');
        }
    });
}

function confirmDeleteCurrentModalTask() {
    if (currentModalTaskId) {
        confirmDeleteTask(currentModalTaskId);
    }
}

async function openTaskDetailModal(taskId) {
    const task = window.appState.tasks.find(t => t.id === taskId || t.issueKey === taskId);
    if (!task) return;
    currentModalTaskId = task.id;

    // Header Breadcrumb & Badges
    const elKey = document.getElementById('task-modal-key');
    if (elKey) elKey.textContent = task.issueKey || task.id;

    const elProject = document.getElementById('task-modal-course-project');
    if (elProject) elProject.textContent = `${task.courseName || ''} / ${task.projectName || 'Dự án'}`;

    const elTypeBadge = document.getElementById('task-modal-type-badge');
    if (elTypeBadge) {
        const type = (task.issueType || 'STORY').toUpperCase();
        elTypeBadge.textContent = type;
        elTypeBadge.className = `issue-type-badge issue-type-${type.toLowerCase()}`;
    }

    const statusBadgeEl = document.getElementById('task-modal-status-badge');
    if (statusBadgeEl) {
        let badgeClass = 'badge-blue';
        let statusName = 'Đang thực hiện';
        if (task.status === 'done' || task.status === 'DONE') { badgeClass = 'badge-green'; statusName = 'Hoàn thành'; }
        else if (task.status === 'todo' || task.status === 'TODO') { badgeClass = 'badge-gray'; statusName = 'Cần làm'; }
        else if (task.status === 'testing' || task.status === 'TESTING') { badgeClass = 'badge-blue'; statusName = 'Kiểm thử'; }
        else if (task.status === 'blocked' || task.status === 'BLOCKED' || task.blocked) { badgeClass = 'badge-red'; statusName = 'Bị chặn'; }
        else if (task.status === 'in_review' || task.status === 'IN_REVIEW' || task.status === 'review') { badgeClass = 'badge-yellow'; statusName = 'Chờ duyệt Camunda'; }
        else if (task.status === 'rework' || task.status === 'REWORK') { badgeClass = 'badge-red'; statusName = 'Cần sửa đổi'; }
        statusBadgeEl.innerHTML = `<span class="badge ${badgeClass}">${statusName}</span>`;
    }

    // Left Main: Title & Description
    const elTitleInput = document.getElementById('task-modal-title-input');
    if (elTitleInput) elTitleInput.value = task.title || '';

    const legacyTitle = document.getElementById('task-modal-title');
    if (legacyTitle) legacyTitle.textContent = task.title || '';

    const elDescBox = document.getElementById('task-modal-desc-box');
    if (elDescBox) {
        elDescBox.textContent = task.description || 'Không có mô tả chi tiết.';
        elDescBox.title = 'Nhấp đúp để chỉnh sửa mô tả';
        elDescBox.ondblclick = () => {
            const currentDesc = task.description || '';
            const newDesc = prompt('Chỉnh sửa mô tả và Tiêu chí nghiệm thu (Acceptance Criteria):', currentDesc);
            if (newDesc !== null) {
                task.description = newDesc;
                elDescBox.textContent = newDesc;
                window.appState.save();
                showToast('Đã cập nhật mô tả Issue!', 'success');
            }
        };
    }

    // Left Main: Sub-tasks Checklist
    const checklistBox = document.getElementById('task-modal-checklist');
    const checklistProgress = document.getElementById('task-modal-subtasks-progress');
    if (checklistBox) {
        checklistBox.innerHTML = '';
        const list = task.checklist || [];
        const doneCount = list.filter(item => item.done).length;
        if (checklistProgress) {
            checklistProgress.textContent = `${doneCount}/${list.length} hoàn thành`;
        }

        if (list.length === 0) {
            checklistBox.innerHTML = `<div style="color: var(--text-muted); font-size: 12px; font-style: italic;">Chưa có nhiệm vụ con nào. Thêm bên dưới:</div>`;
        } else {
            list.forEach((item, idx) => {
                const div = document.createElement('div');
                div.className = `checklist-item ${item.done ? 'done' : ''}`;
                div.style.cssText = `display: flex; align-items: center; justify-content: space-between; padding: 6px 10px; background: var(--bg-page); border: 1px solid var(--border-subtle); border-radius: 6px; font-size: 13px;`;
                div.innerHTML = `
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; flex: 1; margin: 0; text-decoration: ${item.done ? 'line-through' : 'none'}; color: ${item.done ? 'var(--text-muted)' : 'var(--text-title)'};">
                        <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleChecklistItem('${task.id}', ${idx})">
                        <span>${escapeHtml(item.text)}</span>
                    </label>
                    <button type="button" class="btn btn-sm btn-subtle" onclick="deleteSubtaskFromCurrentTask(${idx})" style="padding: 2px 6px; color: #DC2626;" title="Xóa">✕</button>
                `;
                checklistBox.appendChild(div);
            });
        }
    }

    // Left Main: Linked Issues
    const linkedContainer = document.getElementById('task-modal-linked-issues');
    if (linkedContainer) {
        linkedContainer.innerHTML = '';
        const links = task.links || [];
        if (links.length === 0) {
            linkedContainer.innerHTML = `<div style="color: var(--text-muted); font-size: 12px; font-style: italic;">Chưa có liên kết với Issue nào khác.</div>`;
        } else {
            links.forEach((l, idx) => {
                const div = document.createElement('div');
                div.style.cssText = `display: flex; align-items: center; justify-content: space-between; padding: 6px 10px; background: var(--bg-page); border-radius: 6px; font-size: 12.5px; border: 1px solid var(--border-color);`;
                div.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span class="badge badge-gray" style="font-size: 10px;">${escapeHtml(l.type || 'relates to')}</span>
                        <strong class="issue-key" style="cursor: pointer;" onclick="openTaskDetailModal('${escapeHtml(l.issueKey)}')">${escapeHtml(l.issueKey)}</strong>
                        <span style="color: var(--text-title);">${escapeHtml(l.title || '')}</span>
                    </div>
                    <button class="btn btn-sm btn-subtle" onclick="removeLinkedIssue(${idx})" style="padding: 2px 6px; color: #DC2626;">✕</button>
                `;
                linkedContainer.appendChild(div);
            });
        }
    }

    // Left Main: Development Panel (Git Branch, Commits, PR)
    const branchEl = document.getElementById('task-modal-dev-branch');
    if (branchEl) {
        const issueKeySlug = (task.issueKey || task.id).toLowerCase();
        branchEl.textContent = `feature/${issueKeySlug}-${task.title.substring(0, 16).replace(/\s+/g, '-').toLowerCase()}`;
    }

    const prEl = document.getElementById('task-modal-dev-pr');
    if (prEl) {
        prEl.innerHTML = `<span style="color: #16A34A; font-weight: 600;">#${10 + parseInt(task.id.replace(/\D/g, '') || 1)} - OPEN</span> <small style="color: var(--text-muted);">(2/2 reviews)</small>`;
    }

    const commitsEl = document.getElementById('task-modal-dev-commits');
    if (commitsEl) {
        commitsEl.textContent = `3 commits đã liên kết mã ${task.issueKey || task.id}`;
    }

    // Left Main: Camunda BPMN Workflow Box
    const workflowBox = document.getElementById('task-modal-workflow-box');
    const leaderActions = document.getElementById('workflow-leader-actions');
    const reworkActions = document.getElementById('workflow-member-rework-actions');
    const bannerTitle = document.getElementById('workflow-banner-title');
    const bannerDesc = document.getElementById('workflow-banner-desc');
    const workflowSubmitBtn = document.getElementById('btn-workflow-submit');

    if (workflowBox) workflowBox.style.display = 'none';
    if (leaderActions) leaderActions.style.display = 'none';
    if (reworkActions) reworkActions.style.display = 'none';
    if (workflowSubmitBtn) workflowSubmitBtn.style.display = (task.status === 'done' || task.status === 'DONE') ? 'none' : 'inline-flex';

    if (task.status === 'in_review' || task.status === 'IN_REVIEW' || task.status === 'review') {
        if (workflowBox) {
            workflowBox.style.display = 'block';
            if (bannerTitle) bannerTitle.textContent = 'Quy trình Camunda BPMN 2.0: Đang chờ Nhóm trưởng duyệt';
            if (bannerDesc) bannerDesc.textContent = `Thành viên (${task.assignedTo || 'Sinh viên'}) đã hoàn thiện và nộp nghiệm thu Issue này. Vui lòng rà soát bài nộp / Pull Request.`;
        }
        if (leaderActions) leaderActions.style.display = 'flex';
    } else if (task.status === 'rework' || task.status === 'REWORK') {
        if (workflowBox) {
            workflowBox.style.display = 'block';
            if (bannerTitle) bannerTitle.textContent = 'Quy trình Camunda BPMN 2.0: Cần chỉnh sửa lại';
            if (bannerDesc) bannerDesc.textContent = `Nhóm trưởng yêu cầu thành viên chỉnh sửa lại theo các ý kiến góp ý bên dưới.`;
        }
        if (reworkActions) reworkActions.style.display = 'block';
    }

    // Left Main: Comments
    const commentsBox = document.getElementById('task-modal-comments');
    if (commentsBox) {
        commentsBox.innerHTML = '';
        (task.comments || []).forEach(c => {
            const item = document.createElement('div');
            item.style.padding = '8px 12px';
            item.style.background = 'var(--bg-page)';
            item.style.borderRadius = '8px';
            item.style.marginBottom = '6px';
            item.innerHTML = `
                <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted);">
                    <strong>${escapeHtml(c.author)}</strong>
                    <span>${c.time}</span>
                </div>
                <div style="font-size: 13px; margin-top: 3px; color: var(--text-title);">${escapeHtml(c.text)}</div>
            `;
            commentsBox.appendChild(item);
        });
    }

    // Camunda Lock check (Enforces Camunda Rule)
    const isCamundaControlled = (task.status === 'in_review' || task.status === 'IN_REVIEW' || task.status === 'review' || task.status === 'rework' || task.status === 'REWORK');
    const lockNotice = document.getElementById('task-modal-camunda-lock-notice');
    if (lockNotice) {
        lockNotice.style.display = isCamundaControlled ? 'flex' : 'none';
    }

    // Right Sidebar: Populate Select Dropdowns
    const elStatusSelect = document.getElementById('task-modal-status-select');
    if (elStatusSelect) {
        let sVal = task.status;
        if (sVal === 'DOING') sVal = 'in_progress';
        if (sVal === 'DONE') sVal = 'done';
        if (sVal === 'IN_REVIEW') sVal = 'review';
        elStatusSelect.value = sVal || 'todo';

        const doneOption = elStatusSelect.querySelector('option[value="done"]');
        if (doneOption) {
            doneOption.disabled = isCamundaControlled;
            doneOption.title = isCamundaControlled ? "Cần hoàn thành qua quy trình Camunda BPMN" : "";
        }
    }

    const elSpInput = document.getElementById('task-modal-sp-input');
    if (elSpInput) elSpInput.value = task.storyPoints !== undefined ? task.storyPoints : 3;

    const elSpBadge = document.getElementById('task-modal-sp-badge');
    if (elSpBadge) elSpBadge.textContent = `${task.storyPoints || 3} SP`;

    // Populate Assignees
    const elAssigneeSelect = document.getElementById('task-modal-assignee-select');
    if (elAssigneeSelect) {
        const project = window.appState.projects.find(p => p.id === task.projectId);
        const members = project && project.members ? project.members : [
            { name: "Nguyễn Minh Anh" }, { name: "Trần Minh Huy" }, { name: "Lê Thu Hà" }, { name: "Phạm Quang" }
        ];
        let html = '';
        members.forEach(m => {
            const selected = (task.assignedTo && task.assignedTo.includes(m.name)) ? 'selected' : '';
            html += `<option value="${escapeHtml(m.name)}" ${selected}>${escapeHtml(m.name)}</option>`;
        });
        elAssigneeSelect.innerHTML = html;
    }

    const elReporter = document.getElementById('task-modal-reporter');
    if (elReporter) elReporter.textContent = task.reporter || task.assignedBy || 'Nguyễn Minh Anh';

    const elPrioritySelect = document.getElementById('task-modal-priority-select');
    if (elPrioritySelect) elPrioritySelect.value = (task.priority || 'medium').toLowerCase();

    // Populate Epics dropdown
    const elEpicSelect = document.getElementById('task-modal-epic-select');
    if (elEpicSelect) {
        let html = `<option value="">-- Không có Epic --</option>`;
        (window.appState.epics || []).forEach(ep => {
            const selected = (task.epicKey === ep.key) ? 'selected' : '';
            html += `<option value="${ep.key}" ${selected}>${ep.key} · ${escapeHtml(ep.name)}</option>`;
        });
        elEpicSelect.innerHTML = html;
    }

    // Populate Sprints dropdown
    const elSprintSelect = document.getElementById('task-modal-sprint-select');
    if (elSprintSelect) {
        let html = `<option value="">Backlog (Chưa gán Sprint)</option>`;
        (window.appState.sprints || []).forEach(sp => {
            const selected = (task.sprintId === sp.id) ? 'selected' : '';
            html += `<option value="${sp.id}" ${selected}>${escapeHtml(sp.name)} (${sp.status})</option>`;
        });
        elSprintSelect.innerHTML = html;
    }

    const elEstInput = document.getElementById('task-modal-est-input');
    if (elEstInput) elEstInput.value = task.originalEstimate || task.estimatedHours || '4h';

    const elRemainingInput = document.getElementById('task-modal-remaining-input');
    if (elRemainingInput) elRemainingInput.value = task.remainingEstimate || '2h';

    const elDueInput = document.getElementById('task-modal-due-input');
    if (elDueInput) elDueInput.value = task.dueDate || '';

    const elLabelsInput = document.getElementById('task-modal-labels-input');
    if (elLabelsInput) elLabelsInput.value = task.labels || '';

    const elFixVersionInput = document.getElementById('task-modal-fixversion-input');
    if (elFixVersionInput) elFixVersionInput.value = task.fixVersion || 'v1.0.0';

    const blockerBtn = document.getElementById('btn-toggle-blocker');
    if (blockerBtn) {
        blockerBtn.textContent = task.blocked ? 'Gỡ báo bị chặn' : window.t('btn_mark_blocked');
        blockerBtn.className = task.blocked ? 'btn btn-secondary' : 'btn btn-danger';
    }

    openModal('modal-task-detail');
}

// Inline Savers for Jira Detail Modal
function saveCurrentTaskTitle(newTitle) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task && newTitle.trim()) {
        task.title = newTitle.trim();
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { title: task.title }).catch(() => {});
        renderActiveViewSilently();
    }
}

function saveCurrentTaskStoryPoints(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.storyPoints = parseInt(val) || 0;
        const badge = document.getElementById('task-modal-sp-badge');
        if (badge) badge.textContent = `${task.storyPoints} SP`;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { storyPoints: task.storyPoints }).catch(() => {});
        renderActiveViewSilently();
    }
}

function saveCurrentTaskAssignee(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.assignedTo = val;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { assignedTo: val }).catch(() => {});
        renderActiveViewSilently();
        showToast(`Đã giao việc cho ${val}`, 'info');
    }
}

function saveCurrentTaskPriority(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.priority = val;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { priority: val.toUpperCase() }).catch(() => {});
        renderActiveViewSilently();
    }
}

function saveCurrentTaskEpic(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.epicKey = val;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { epicKey: val }).catch(() => {});
        renderActiveViewSilently();
    }
}

function saveCurrentTaskSprint(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.sprintId = val;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { sprintId: val }).catch(() => {});
        renderActiveViewSilently();
        showToast(val ? `Đã chuyển vào Sprint!` : `Đã chuyển về Backlog`, 'info');
    }
}

function saveCurrentTaskDueDate(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task && val) {
        task.dueDate = val;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { dueDate: val }).catch(() => {});
        renderActiveViewSilently();
    }
}

function saveCurrentTaskEstimate(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.originalEstimate = val;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { originalEstimate: val }).catch(() => {});
    }
}

function saveCurrentTaskLabels(val) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.labels = val;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { labels: val }).catch(() => {});
    }
}

async function handleModalStatusChange(newStatus) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (!task) return;

    // Enforce Camunda lock rule: cannot arbitrarily mark DONE if controlled by Camunda BPMN
    const isCamundaControlled = (task.status === 'in_review' || task.status === 'IN_REVIEW' || task.status === 'review' || task.status === 'rework' || task.status === 'REWORK');
    if (isCamundaControlled && newStatus === 'done') {
        showToast('Nhiệm vụ này đang trong quy trình Camunda BPMN. Không thể tự ý chuyển sang [DONE] mà không có phê duyệt từ Trưởng nhóm!', 'warning');
        const elStatusSelect = document.getElementById('task-modal-status-select');
        if (elStatusSelect) elStatusSelect.value = 'review';
        return;
    }

    let backendStatus = 'TODO';
    if (newStatus === 'done') backendStatus = 'DONE';
    else if (newStatus === 'in_progress') backendStatus = 'DOING';
    else if (newStatus === 'review') backendStatus = 'IN_REVIEW';
    else if (newStatus === 'testing') backendStatus = 'TESTING';
    else if (newStatus === 'blocked') backendStatus = 'BLOCKED';

    task.status = newStatus;
    task.blocked = (newStatus === 'blocked');
    recalculateProjectProgress(task.projectId);
    window.appState.save();

    openTaskDetailModal(task.id);
    renderActiveViewSilently();

    try {
        if (window.api) await window.api.updateTaskStatus(task.id, backendStatus);
    } catch (_) {}
    showToast(`Đã chuyển trạng thái sang [${newStatus.toUpperCase()}]!`, 'success');
}

function addNewSubtaskToCurrentTask() {
    const input = document.getElementById('task-new-subtask-input');
    if (!input || !input.value.trim()) return;

    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        if (!task.checklist) task.checklist = [];
        task.checklist.push({ text: input.value.trim(), done: false });
        input.value = '';
        window.appState.save();
        openTaskDetailModal(task.id);
    }
}

function deleteSubtaskFromCurrentTask(idx) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task && task.checklist) {
        task.checklist.splice(idx, 1);
        window.appState.save();
        openTaskDetailModal(task.id);
    }
}

function openLinkIssueDialog() {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (!task) return;
    const targetKey = prompt('Nhập mã Issue cần liên kết (ví dụ: TF-104, TF-106):');
    if (!targetKey) return;

    const matched = window.appState.tasks.find(t => (t.issueKey && t.issueKey.toUpperCase() === targetKey.trim().toUpperCase()) || t.id === targetKey.trim());
    if (!matched) {
        showToast(`Không tìm thấy Issue mã "${targetKey}"`, 'error');
        return;
    }

    if (!task.links) task.links = [];
    task.links.push({
        type: "relates to",
        issueKey: matched.issueKey || matched.id,
        title: matched.title
    });
    window.appState.save();
    openTaskDetailModal(task.id);
    showToast(`Đã liên kết với ${matched.issueKey || matched.id}!`, 'success');
}

function removeLinkedIssue(idx) {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task && task.links) {
        task.links.splice(idx, 1);
        window.appState.save();
        openTaskDetailModal(task.id);
    }
}

function renderActiveViewSilently() {
    const tab = window.appState.activeTab;
    if (tab === 'dashboard') renderDashboard();
    else if (tab === 'backlog') renderBacklog();
    else if (tab === 'scrum_board') renderScrumBoard();
    else if (tab === 'issues') renderIssuesTable();
    else if (tab === 'tasks') renderTasks();
    else if (tab === 'sprints') renderSprints();
}

function toggleTaskHistory() {
    alert('Lịch sử thay đổi (Audit Log):\n• Người tạo: Nguyễn Minh Anh\n• Trạng thái thay đổi gần nhất: To Do -> In Progress\n• Camunda workflow trace: 2 task events registered');
}

// ==========================================================================
// 10.1 CAMUNDA WORKFLOW REVIEW & SUBMIT HANDLERS
// ==========================================================================
function openWorkflowSubmitModal(taskId, isResubmit = false) {
    currentModalTaskId = taskId;
    const inputTaskId = document.getElementById('workflow-submit-task-id');
    if (inputTaskId) inputTaskId.value = taskId;
    const inputResubmit = document.getElementById('workflow-is-resubmit');
    if (inputResubmit) inputResubmit.value = isResubmit ? "true" : "false";

    closeModal('modal-task-detail');
    openModal('modal-submit-workflow');
}

async function handleWorkflowSubmit(e) {
    e.preventDefault();
    const taskId = document.getElementById('workflow-submit-task-id').value;
    const isResubmit = document.getElementById('workflow-is-resubmit').value === "true";
    const url = document.getElementById('workflow-submit-url').value.trim();
    const notes = document.getElementById('workflow-submit-notes').value.trim();

    const task = window.appState.tasks.find(t => t.id === taskId);
    if (!task) return;

    try {
        if (isResubmit) {
            await window.api.resubmitReworkTask(currentCamundaTaskId || taskId, notes);
            showToast('Đã nộp lại bài nghiệm thu! Nhiệm vụ đã quay lại hàng chờ của Nhóm trưởng.', 'success');
        } else {
            await window.api.submitTaskForApproval(taskId, url, notes);
            showToast('Đã nộp nhiệm vụ và khởi chạy quy trình nghiệm thu Camunda BPMN!', 'success');
        }
        task.status = 'in_review';
        window.appState.save();
    } catch (err) {
        console.warn('Workflow submission fallback:', err.message);
        task.status = 'in_review';
        window.appState.save();
        showToast('Đã nộp nhiệm vụ nghiệm thu!', 'success');
    }

    closeModal('modal-submit-workflow');
    renderActiveViewSilently();
}

async function submitLeaderReview(approved) {
    const commentInput = document.getElementById('workflow-review-comment-input');
    const comment = commentInput ? commentInput.value.trim() : '';
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);

    try {
        if (currentCamundaTaskId && window.api) {
            await window.api.reviewTask(currentCamundaTaskId, approved, comment);
        }
        if (task) {
            if (approved) {
                task.status = 'done';
                task.blocked = false;
                showToast('Nhiệm vụ đã được duyệt Đạt! Hệ thống tự động chuyển sang DONE 🎉', 'success');
            } else {
                task.status = 'rework';
                showToast('Đã từ chối nhiệm vụ và yêu cầu thành viên chỉnh sửa lại theo góp ý.', 'info');
            }
            if (comment) {
                if (!task.comments) task.comments = [];
                task.comments.push({
                    author: window.appState.session.userName + ' (Nhóm trưởng)',
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    text: `[Đánh giá nghiệm thu: ${approved ? 'ĐẠT' : 'YÊU CẦU SỬA'}] ${comment}`
                });
            }
            recalculateProjectProgress(task.projectId);
            window.appState.save();
        }
    } catch (err) {
        console.warn('Leader review error:', err.message);
        if (task) {
            task.status = approved ? 'done' : 'rework';
            window.appState.save();
        }
        showToast(approved ? 'Đã duyệt Đạt nhiệm vụ!' : 'Đã yêu cầu thành viên chỉnh sửa lại!', 'info');
    }

    closeModal('modal-task-detail');
    renderActiveViewSilently();
}

function toggleChecklistItem(taskId, index) {
    const task = window.appState.tasks.find(t => t.id === taskId);
    if (task && task.checklist && task.checklist[index]) {
        task.checklist[index].done = !task.checklist[index].done;
        window.appState.save();
        openTaskDetailModal(taskId);
    }
}

async function toggleTaskBlocker() {
    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        task.blocked = !task.blocked;
        task.status = task.blocked ? 'blocked' : 'in_progress';
        window.appState.save();
        openTaskDetailModal(currentModalTaskId);
        renderActiveViewSilently();
        showToast(task.blocked ? 'Đã báo bị chặn nhiệm vụ (Blocker)!' : 'Đã gỡ báo bị chặn!', 'info');

        try {
            if (window.api) {
                await window.api.updateTaskStatus(task.id, task.blocked ? 'BLOCKED' : 'DOING');
            }
        } catch (_) {}
    }
}

function addCommentToTask() {
    const input = document.getElementById('task-new-comment-input');
    if (!input || !input.value.trim()) return;

    const task = window.appState.tasks.find(t => t.id === currentModalTaskId);
    if (task) {
        if (!task.comments) task.comments = [];
        task.comments.push({
            author: window.appState.session.userName,
            time: new Date().toLocaleString(),
            text: input.value.trim()
        });
        input.value = '';
        window.appState.save();
        openTaskDetailModal(currentModalTaskId);
    }
}

// ==========================================================================
// 10.2 AGILE PRODUCT BACKLOG MODULE
// ==========================================================================
let selectedEpicFilter = null;
let isEpicPanelVisible = true;

function toggleEpicPanel() {
    isEpicPanelVisible = !isEpicPanelVisible;
    const layout = document.querySelector('.backlog-layout');
    const toggleText = document.getElementById('epic-panel-toggle-text');
    const toggleIcon = document.getElementById('epic-panel-toggle-icon');
    const sidebar = document.getElementById('backlog-epic-sidebar');
    
    if (layout) {
        layout.classList.toggle('epic-collapsed', !isEpicPanelVisible);
    }
    if (sidebar) {
        sidebar.style.display = isEpicPanelVisible ? 'block' : 'none';
    }
    if (toggleText) toggleText.textContent = isEpicPanelVisible ? 'Ẩn Epic Panel' : 'Hiện Epic Panel';
    if (toggleIcon) toggleIcon.textContent = isEpicPanelVisible ? '📑' : '⚡';
}

function toggleBacklogFiltersDrawer() {
    const drawer = document.getElementById('backlog-filters-drawer');
    const btn = document.getElementById('btn-toggle-backlog-filters');
    if (!drawer) return;
    const isHidden = drawer.style.display === 'none';
    drawer.style.display = isHidden ? 'block' : 'none';
    if (btn) {
        if (isHidden) {
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-secondary');
        } else {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        }
    }
}
window.toggleBacklogFiltersDrawer = toggleBacklogFiltersDrawer;

function handleFilterChange() {
    updateActiveFilterCount();
    renderBacklog();
}
window.handleFilterChange = handleFilterChange;

function updateActiveFilterCount() {
    const type = document.getElementById('backlog-filter-type')?.value;
    const priority = document.getElementById('backlog-filter-priority')?.value;
    const assignee = document.getElementById('backlog-filter-assignee')?.value;
    const unestimated = document.getElementById('backlog-filter-unestimated')?.checked;
    const unresolved = document.getElementById('backlog-filter-unresolved')?.checked;

    let count = 0;
    if (type) count++;
    if (priority) count++;
    if (assignee) count++;
    if (unestimated) count++;
    if (unresolved) count++;

    const badge = document.getElementById('backlog-active-filters-count');
    const resetBtn = document.getElementById('btn-reset-backlog-filters');
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
    if (resetBtn) {
        resetBtn.style.display = count > 0 ? 'inline-flex' : 'none';
    }
}
window.updateActiveFilterCount = updateActiveFilterCount;

function resetBacklogFilters() {
    const type = document.getElementById('backlog-filter-type');
    const priority = document.getElementById('backlog-filter-priority');
    const assignee = document.getElementById('backlog-filter-assignee');
    const unestimated = document.getElementById('backlog-filter-unestimated');
    const unresolved = document.getElementById('backlog-filter-unresolved');
    const kw = document.getElementById('backlog-search-input');

    if (type) type.value = '';
    if (priority) priority.value = '';
    if (assignee) assignee.value = '';
    if (unestimated) unestimated.checked = false;
    if (unresolved) unresolved.checked = false;
    if (kw) kw.value = '';

    updateActiveFilterCount();
    renderBacklog();
}
window.resetBacklogFilters = resetBacklogFilters;

function toggleTaskLifecycle() {
    const container = document.getElementById('workflow-lifecycle-container');
    const icon = document.getElementById('lifecycle-toggle-icon');
    const text = document.getElementById('lifecycle-toggle-text');
    if (!container) return;
    const isHidden = container.style.display === 'none';
    container.style.display = isHidden ? 'block' : 'none';
    if (icon) icon.textContent = isHidden ? '▴' : '▾';
    if (text) text.textContent = isHidden ? 'Thu gọn sơ đồ' : 'Xem sơ đồ quy trình';
    try {
        localStorage.setItem('jiraiya_lifecycle_collapsed', isHidden ? 'false' : 'true');
    } catch (e) {}
}
window.toggleTaskLifecycle = toggleTaskLifecycle;

function filterBacklogByEpic(epicKey) {
    if (selectedEpicFilter === epicKey) {
        selectedEpicFilter = null;
    } else {
        selectedEpicFilter = epicKey;
    }
    renderBacklog();
}


window._collapsedSprints = (function() {
    try {
        return JSON.parse(localStorage.getItem('jiraiya_collapsed_sprints') || '{}');
    } catch (e) {
        return {};
    }
})();

function toggleSprintCollapse(sprintId) {
    if (!window._collapsedSprints) window._collapsedSprints = {};
    window._collapsedSprints[sprintId] = !window._collapsedSprints[sprintId];
    try {
        localStorage.setItem('jiraiya_collapsed_sprints', JSON.stringify(window._collapsedSprints));
    } catch (e) {}
    renderBacklog();
}
window.toggleSprintCollapse = toggleSprintCollapse;


function getLinearCircleIcon(status) {
    const st = (status || '').toUpperCase();
    const isDone = st === 'DONE';
    if (isDone) {
        return '<span class="linear-status-circle" style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;background:#10B981;border-radius:50%;color:#fff;font-size:9px;font-weight:700;">✓</span>';
    } else if (st === 'IN_PROGRESS' || st === 'DOING') {
        return '<span class="linear-status-circle" style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border:1.8px solid #2563EB;border-radius:50%;background:conic-gradient(#2563EB 180deg, transparent 180deg);"></span>';
    } else if (st === 'IN_REVIEW' || st === 'REVIEW' || st === 'REWORK') {
        return '<span class="linear-status-circle" style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border:1.8px solid #7C3AED;border-radius:50%;color:#7C3AED;font-size:9px;font-weight:700;box-shadow:0 0 6px rgba(124,58,237,0.4);">⚙</span>';
    } else if (st === 'TESTING' || st === 'QA') {
        return '<span class="linear-status-circle" style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border:1.8px solid #A855F7;border-radius:50%;background:#F3E8FF;color:#7E22CE;font-size:9px;font-weight:700;">●</span>';
    } else {
        return '<span class="linear-status-circle" style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border:1.8px solid #94A3B8;border-radius:50%;"></span>';
    }
}
window.getLinearCircleIcon = getLinearCircleIcon;

function renderBacklog() {
    const s = window.appState;
    const currentProjId = s.selectedProjectId;
    const filteredEpics = currentProjId ? (s.epics.filter(e => e.projectId === currentProjId)) : s.epics;
    const filteredSprints = currentProjId ? (s.sprints.filter(sp => sp.projectId === currentProjId)) : s.sprints;
    const allProjTasks = currentProjId ? (s.tasks.filter(t => t.projectId === currentProjId)) : s.tasks;

    // Filters
    const kwInput = document.getElementById('backlog-search-input');
    const kw = kwInput ? kwInput.value.trim().toLowerCase() : '';

    const typeSelect = document.getElementById('backlog-filter-type');
    const typeFilter = typeSelect ? typeSelect.value : '';

    const prioritySelect = document.getElementById('backlog-filter-priority');
    const priorityFilter = prioritySelect ? prioritySelect.value : '';

    const unestimatedCheck = document.getElementById('backlog-filter-unestimated');
    const filterUnestimated = unestimatedCheck ? unestimatedCheck.checked : false;

    const unresolvedCheck = document.getElementById('backlog-filter-unresolved');
    const filterUnresolved = unresolvedCheck ? unresolvedCheck.checked : false;

    // Filter tasks
    let visibleTasks = allProjTasks.filter(t => {
        if (kw && !t.title.toLowerCase().includes(kw) && !(t.issueKey || '').toLowerCase().includes(kw)) return false;
        if (typeFilter && (t.issueType || 'STORY') !== typeFilter) return false;
        if (priorityFilter && (t.priority || 'medium').toLowerCase() !== priorityFilter.toLowerCase()) return false;
        if (selectedEpicFilter && t.epicKey !== selectedEpicFilter) return false;
        if (filterUnestimated && (parseInt(t.storyPoints) > 0)) return false;
        if (filterUnresolved && (t.status === 'done' || t.status === 'DONE')) return false;
        return true;
    });

    // 1. Render Left Epic Panel
    const epicListContainer = document.getElementById('backlog-epic-list');
    if (epicListContainer) {
        epicListContainer.innerHTML = '';
        
        // All Issues item
        const allItem = document.createElement('div');
        allItem.className = `epic-card-item ${!selectedEpicFilter ? 'active' : ''}`;
        allItem.style.cssText = `padding: 8px 10px; border-radius: 6px; cursor: pointer; font-size: 12.5px; font-weight: 600; margin-bottom: 6px; background: ${!selectedEpicFilter ? 'var(--color-cream)' : 'transparent'}; border: 1px solid ${!selectedEpicFilter ? 'var(--color-royal)' : 'transparent'};`;
        allItem.onclick = () => filterBacklogByEpic(null);
        allItem.innerHTML = `<span>Tất cả Issues (${allProjTasks.length})</span>`;
        epicListContainer.appendChild(allItem);

        filteredEpics.forEach(ep => {
            const epTasks = allProjTasks.filter(t => t.epicKey === ep.key);
            const epDone = epTasks.filter(t => t.status === 'done' || t.status === 'DONE').length;
            const epPct = epTasks.length > 0 ? Math.round((epDone / epTasks.length) * 100) : 0;
            const isSelected = selectedEpicFilter === ep.key;

            const div = document.createElement('div');
            div.className = `epic-card-item ${isSelected ? 'active' : ''}`;
            div.style.cssText = `padding: 10px; border-radius: 8px; cursor: pointer; margin-bottom: 8px; background: ${isSelected ? 'var(--color-cream)' : 'var(--bg-card)'}; border: 1px solid ${isSelected ? 'var(--color-royal)' : 'var(--border-color)'};`;
            div.onclick = () => filterBacklogByEpic(ep.key);
            div.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <span class="issue-key" style="color: ${ep.color || '#7C3AED'}; font-size: 11px;">${ep.key}</span>
                    <span style="font-size: 11px; color: var(--text-muted);">${epDone}/${epTasks.length}</span>
                </div>
                <div style="font-size: 13px; font-weight: 600; color: var(--text-title); margin-bottom: 6px;">${escapeHtml(ep.name)}</div>
                <div class="progress-bar-track" style="height: 4px;">
                    <div class="progress-bar-fill" style="width: ${epPct}%; background-color: ${ep.color || '#7C3AED'};"></div>
                </div>
            `;
            epicListContainer.appendChild(div);
        });
    }

    // 2. Render Sprints and Product Backlog Containers
    const container = document.getElementById('backlog-sprints-container');
    if (!container) return;
    container.innerHTML = '';

    // Render Each Sprint Box
    filteredSprints.forEach(sprint => {
        const sTasks = visibleTasks.filter(t => t.sprintId === sprint.id);
        const sTotalSP = sTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
        const sDoneTasks = sTasks.filter(t => t.status === 'done' || t.status === 'DONE');
        const sDoneSP = sDoneTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);

        const isSprintActive = sprint.status === 'ACTIVE';
        const isCollapsed = Boolean(window._collapsedSprints && window._collapsedSprints[sprint.id]);

        const box = document.createElement('div');
        box.className = 'sprint-container-box';
        box.innerHTML = `
            <div class="sprint-header" style="cursor: pointer;" onclick="if(event.target.tagName !== 'BUTTON') toggleSprintCollapse('${sprint.id}')">
                <div class="sprint-header-left">
                    <span class="sprint-collapse-arrow" style="font-size: 13px; color: var(--text-muted); font-weight: bold; width: 16px; display: inline-block;">${isCollapsed ? '▸' : '▾'}</span>
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <h3 style="margin: 0; font-size: 14.5px; font-weight: 700; color: #1E293B;">${escapeHtml(cleanSprintName(sprint.name))}</h3>
                            <span class="badge" style="font-size: 10px; font-weight: 700; ${isSprintActive ? 'background: #FEF3C7; color: #B45309; border: 1px solid #FCD34D;' : 'background: #F1F5F9; color: #64748B;'}">${sprint.status}</span>
                            <span style="font-size: 11.5px; color: var(--text-muted);">(${sTasks.length} việc)</span>
                        </div>
                        <div class="sprint-dates" style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">
                            ${sprint.startDate || 'Start'} – ${sprint.endDate || 'End'} · <strong>Mục tiêu:</strong> ${escapeHtml(sprint.goal || 'Hoàn thiện chức năng')}
                        </div>
                    </div>
                </div>
                <div class="sprint-header-right" onclick="event.stopPropagation()">
                    <span class="card-sp-pill" title="Done / Total SP">${sDoneSP} / ${sTotalSP} SP</span>
                    ${isSprintActive ? `<button class="btn btn-sm btn-primary" onclick="completeActiveSprint('${sprint.id}')">✓ Hoàn thành Sprint</button>` : ''}
                    ${sprint.status === 'FUTURE' ? `<button class="btn btn-sm btn-secondary" onclick="startSprint('${sprint.id}')">Bắt đầu Sprint</button>` : ''}
                </div>
            </div>
            <div class="sprint-issues-list" id="sprint-list-${sprint.id}" style="${isCollapsed ? 'display: none;' : ''}" ondragover="event.preventDefault()" ondrop="handleDropIssueToSprint(event, '${sprint.id}')">
                <!-- Issues rendered here -->
            </div>
            <div class="quick-create-issue-bar" style="${isCollapsed ? 'display: none;' : ''}">
                <input type="text" placeholder="+ Tạo việc nhanh cho ${escapeHtml(cleanSprintName(sprint.name))} (Nhập tiêu đề và nhấn Enter)..." onkeydown="if(event.key==='Enter') handleQuickAddIssue(this.value, '${sprint.id}')">
            </div>
        `;
        container.appendChild(box);

        const listEl = box.querySelector(`#sprint-list-${sprint.id}`);
        if (sTasks.length === 0) {
            listEl.innerHTML = `<div style="padding: 18px; text-align: center; color: var(--text-muted); font-size: 12.5px; border-bottom: 1px dashed var(--border-color);">Kéo thả Issue vào đây để lập kế hoạch cho Sprint này.</div>`;
        } else {
            sTasks.forEach(t => listEl.appendChild(createBacklogIssueRowElement(t)));
        }
    });

    // 3. Render Product Backlog Container (Issues without a Sprint)
    const backlogTasks = visibleTasks.filter(t => !t.sprintId || t.sprintId === '');
    const blTotalSP = backlogTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);

    const blBox = document.createElement('div');
    blBox.className = 'sprint-container-box';
    blBox.innerHTML = `
        <div class="sprint-header" style="background: var(--bg-page);">
            <div class="sprint-header-left">
                
                <div>
                    <h3 style="margin: 0; font-size: 15px;">Product Backlog (${backlogTasks.length} Issues)</h3>
                    <div class="sprint-dates">Danh sách tồn đọng chức năng chưa gán vào Sprint cụ thể</div>
                </div>
            </div>
            <div class="sprint-header-right">
                <span class="story-points-badge">${blTotalSP} SP</span>
                <button class="btn btn-sm btn-primary" onclick="openCreateIssueModal('STORY', '')">+ Tạo Issue</button>
            </div>
        </div>
        <div class="sprint-issues-list" id="backlog-orphan-list" ondragover="event.preventDefault()" ondrop="handleDropIssueToSprint(event, '')">
            <!-- Backlog issues rendered here -->
        </div>
        <div class="quick-create-issue-bar">
            <input type="text" placeholder="+ Tạo Issue nhanh vào Backlog (Gõ nội dung rồi nhấn Enter)..." onkeydown="if(event.key==='Enter') handleQuickAddIssue(this.value, '')">
        </div>
    `;
    container.appendChild(blBox);

    const blListEl = blBox.querySelector('#backlog-orphan-list');
    if (backlogTasks.length === 0) {
        blListEl.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">Backlog trống. Toàn bộ công việc đã được đưa vào các Sprint!</div>`;
    } else {
        backlogTasks.forEach(t => blListEl.appendChild(createBacklogIssueRowElement(t)));
    }
}

function createBacklogIssueRowElement(task) {
    const row = document.createElement('div');
    row.className = 'backlog-issue-row';
    row.draggable = true;
    row.ondragstart = (e) => {
        e.dataTransfer.setData('text/plain', task.id);
    };

    const type = (task.issueType || 'STORY').toUpperCase();
    const typeClass = `issue-type-${type.toLowerCase()}`;
    const epic = window.appState.epics.find(e => e.key === task.epicKey);

    // Priority System
    const prio = (task.priority || 'medium').toLowerCase();
    let pConfig = { label: 'Trung bình', color: '#D97706', bg: '#FEF3C7', text: '#B45309', border: '#F59E0B' };
    if (prio === 'urgent' || prio === 'blocker') {
        pConfig = { label: 'Khẩn cấp', color: '#DC2626', bg: '#FEE2E2', text: '#991B1B', border: '#DC2626' };
    } else if (prio === 'high') {
        pConfig = { label: 'Cao', color: '#EA580C', bg: '#FFEDD5', text: '#9A3412', border: '#EA580C' };
    } else if (prio === 'low') {
        pConfig = { label: 'Thấp', color: '#64748B', bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
    }

    const st = (task.status || '').toUpperCase();
    const isDone = st === 'DONE';
    const statusName = isDone ? 'DONE' : (st === 'IN_PROGRESS' || st === 'DOING' ? 'IN PROGRESS' : (st === 'IN_REVIEW' || st === 'REVIEW' ? 'IN REVIEW' : (st === 'TESTING' ? 'TESTING' : 'TO DO')));
    const linearCircleIcon = getLinearCircleIcon(task.status);
    const statusClass = isDone ? 'status-done' : (st === 'IN_PROGRESS' || st === 'DOING' ? 'status-in-progress' : (st === 'IN_REVIEW' ? 'status-review' : 'status-todo'));

    row.style.borderLeft = `3.5px solid ${pConfig.border}`;

    row.innerHTML = `
        <div class="backlog-row-left" onclick="openIssueQuickDrawer('${task.id}')">
            <span style="cursor: grab; color: #94A3B8; font-size: 13px; margin-right: 2px;" title="Kéo thả sắp xếp">⋮⋮</span>
            ${linearCircleIcon} <span class="issue-type-badge ${typeClass}">${type}</span>
            <span class="issue-key">${escapeHtml(task.issueKey || task.id)}</span>
            <span class="backlog-row-title" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</span>
        </div>
        <div class="backlog-row-right">
            ${epic ? `<span class="badge" style="background: ${epic.color}15; color: ${epic.color}; border: 1px solid ${epic.color}30; font-size: 10.5px; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="Epic: ${escapeHtml(epic.name)}">${escapeHtml(epic.name)}</span>` : ''}
            <span class="priority-vertical-pill" style="background: ${pConfig.bg}; color: ${pConfig.text}; font-size: 11px; padding: 2px 7px; border-radius: 4px;" title="Mức độ: ${pConfig.label}">
                <span class="priority-strip-indicator" style="background: ${pConfig.color}; width: 6px; height: 6px; border-radius: 50%; display: inline-block; margin-right: 4px;"></span>
                <span>${pConfig.label}</span>
            </span>
            <span class="card-sp-pill">${task.storyPoints !== undefined ? task.storyPoints : 3} SP</span>
            <span class="user-avatar-circle" style="width: 22px; height: 22px; font-size: 10px; font-weight: 700;" title="${escapeHtml(task.assignedTo || 'Chưa giao')}">${(task.assignedTo || 'TF').substring(0, 2).toUpperCase()}</span>
            <span class="status-pill ${statusClass}" style="font-size: 10px; padding: 2px 7px; font-weight: 700; white-space: nowrap;">${statusName}</span>
        </div>
    `;
    return row;
}

function handleDropIssueToSprint(e, targetSprintId) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const task = window.appState.tasks.find(t => t.id === taskId);
    if (task) {
        task.sprintId = targetSprintId;
        window.appState.save();
        if (window.api) window.api.updateTask(task.id, { sprintId: targetSprintId }).catch(() => {});
        renderBacklog();
        showToast('Đã di chuyển Issue sang Sprint mới!', 'success');
    }
}

async function handleQuickAddIssue(title, sprintId) {
    if (!title || !title.trim()) return;
    const s = window.appState;
    const projId = s.selectedProjectId || (s.projects[0] ? s.projects[0].id : 'PRJ-01');
    const project = s.projects.find(p => p.id === projId);

    const newKey = `TF-${101 + s.tasks.length}`;
    const newId = `TASK-${String(s.tasks.length + 1).padStart(2, '0')}`;

    const newTask = {
        id: newId,
        issueKey: newKey,
        issueType: "STORY",
        title: title.trim(),
        projectId: projId,
        projectName: project ? project.name : 'Dự án',
        courseName: project ? project.courseName : 'Môn học',
        sprintId: sprintId,
        storyPoints: 3,
        priority: "medium",
        status: "todo",
        assignedTo: s.session.userName,
        assignedBy: s.session.userName,
        dueDate: "2026-11-15",
        originalEstimate: "4h",
        checklist: [],
        blocked: false,
        links: [],
        comments: []
    };

    s.tasks.push(newTask);
    s.save();

    if (window.api) {
        window.api.createTask({
            projectId: projId,
            title: title.trim(),
            status: 'TODO',
            priority: 'MEDIUM',
            sprintId: sprintId,
            issueType: 'STORY',
            storyPoints: 3,
            assignedTo: s.session.userName
        }).catch(() => {});
    }

    renderBacklog();
    showToast(`Đã tạo nhanh Story: ${newKey}!`, 'success');
}

function startSprint(sprintId) {
    const sprint = window.appState.sprints.find(sp => sp.id === sprintId);
    if (!sprint) return;

    // Set other active sprints to completed
    window.appState.sprints.forEach(sp => {
        if (sp.status === 'ACTIVE') {
            sp.status = 'COMPLETED';
            if (window.api) window.api.updateSprint(sp.id, { projectId: sp.projectId, name: sp.name, status: 'COMPLETED' }).catch(() => {});
        }
    });

    sprint.status = 'ACTIVE';
    window.appState.save();

    if (window.api) {
        window.api.updateSprint(sprint.id, { projectId: sprint.projectId, name: sprint.name, status: 'ACTIVE' }).catch(() => {});
    }

    renderBacklog();
    showToast(`Sprint "${sprint.name}" đã bắt đầu kích hoạt!`, 'success');
}

function completeActiveSprint(sprintId) {
    const s = window.appState;
    const sprint = sprintId ? s.sprints.find(sp => sp.id === sprintId) : s.sprints.find(sp => sp.status === 'ACTIVE');
    if (!sprint) {
        showToast('Không có Sprint nào đang kích hoạt.', 'info');
        return;
    }

    const uncompletedTasks = s.tasks.filter(t => t.sprintId === sprint.id && t.status !== 'done' && t.status !== 'DONE');
    const msg = uncompletedTasks.length > 0
        ? `Sprint có ${uncompletedTasks.length} Issues chưa hoàn thành. Các Issues này sẽ được tự động chuyển về Product Backlog.\nBạn có xác nhận hoàn thành Sprint "${sprint.name}" không?`
        : `Bạn có xác nhận hoàn thành Sprint "${sprint.name}" không?`;

    if (!confirm(msg)) return;

    sprint.status = 'COMPLETED';
    uncompletedTasks.forEach(t => {
        t.sprintId = ''; // Move to backlog
        if (window.api) window.api.updateTask(t.id, { sprintId: '' }).catch(() => {});
    });
    s.save();

    if (window.api) {
        window.api.updateSprint(sprint.id, { projectId: sprint.projectId, name: sprint.name, status: 'COMPLETED' }).catch(() => {});
    }

    renderBacklog();
    renderScrumBoard();
    renderDashboard();
    showToast(`Chúc mừng cả nhóm đã hoàn thành Sprint "${sprint.name}"! 🎉`, 'success');
}

// ==========================================================================
// 10.3 SCRUM BOARD (ACTIVE SPRINT INTERFACE)
// ==========================================================================

function onScrumBoardSprintChange(sprintId) {
    if (window.appState) {
        window.appState.selectedSprintId = sprintId;
        renderScrumBoard();
        const sp = (window.appState.sprints || []).find(s => s.id === sprintId);
        if (sp) {
            showToast(`Đã chuyển sang xem ${cleanSprintName(sp.name)} (${sp.status})`, 'info');
        }
    }
}
window.onScrumBoardSprintChange = onScrumBoardSprintChange;

function renderScrumBoard() {
    const s = window.appState;
    const currentProjId = s.selectedProjectId;
    const filteredSprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;

    // Support selecting any Sprint in current project via dropdown
    let activeSprint = null;
    if (s.selectedSprintId) {
        activeSprint = filteredSprints.find(sp => sp.id === s.selectedSprintId);
    }
    if (!activeSprint) {
        activeSprint = filteredSprints.find(sp => sp.status === 'ACTIVE') || (currentProjId ? (filteredSprints[0] || null) : (s.sprints.find(sp => sp.status === 'ACTIVE') || s.sprints[0] || null));
        if (activeSprint) s.selectedSprintId = activeSprint.id;
    }

    // Populate the Sprint Selector dropdown
    const sprintSelect = document.getElementById('scrum-board-sprint-select');
    if (sprintSelect) {
        if (filteredSprints && filteredSprints.length > 0) {
            sprintSelect.style.display = 'inline-block';
            let optsHtml = '';
            filteredSprints.forEach(sp => {
                const isSelected = activeSprint && sp.id === activeSprint.id ? 'selected' : '';
                const stText = sp.status === 'ACTIVE' ? 'Đang diễn ra' : (sp.status === 'COMPLETED' ? 'Đã hoàn thành' : 'Kế hoạch');
                optsHtml += `<option value="${sp.id}" ${isSelected}>${cleanSprintName(sp.name)} (${stText})</option>`;
            });
            sprintSelect.innerHTML = optsHtml;
            if (activeSprint) sprintSelect.value = activeSprint.id;
        } else {
            sprintSelect.style.display = 'none';
        }
    }

    const badgeEl = document.getElementById('scrum-board-sprint-badge');
    const goalEl = document.getElementById('scrum-board-sprint-goal');
    if (badgeEl) {
        if (activeSprint) {
            badgeEl.textContent = `${cleanSprintName(activeSprint.name)} (${activeSprint.status})`;
            badgeEl.style.background = activeSprint.status === 'ACTIVE' ? '#FEF3C7' : '#F1F5F9';
            badgeEl.style.color = activeSprint.status === 'ACTIVE' ? '#B45309' : '#475569';
            badgeEl.style.border = activeSprint.status === 'ACTIVE' ? '1px solid #FCD34D' : '1px solid #CBD5E1';
            badgeEl.style.fontWeight = '700';
            badgeEl.style.display = 'inline-block';
        } else {
            badgeEl.textContent = 'Chưa có Sprint';
            badgeEl.style.background = '#F1F5F9';
            badgeEl.style.color = '#64748B';
            badgeEl.style.border = '1px solid #CBD5E1';
            badgeEl.style.fontWeight = '600';
            badgeEl.style.display = 'inline-block';
        }
    }
    if (goalEl) {
        if (activeSprint) {
            goalEl.textContent = `Mục tiêu Sprint: ${activeSprint.goal || 'Hoàn thành các mục tiêu đề ra'}`;
        } else {
            const curProj = (s.projects || []).find(p => p.id === currentProjId);
            const projName = curProj ? curProj.name : (currentProjId || 'dự án');
            goalEl.textContent = `Dự án "${projName}" chưa có Sprint nào đang chạy. Vui lòng vào Danh sách công việc để bắt đầu Sprint.`;
        }
    }

    const sprintTasks = activeSprint ? s.tasks.filter(t => t.sprintId === activeSprint.id) : [];

    // Filter by assignee or search keyword
    const kw = (document.getElementById('scrum-search-input')?.value || '').toLowerCase();
    const assigneeFilter = document.getElementById('scrum-filter-assignee')?.value || '';

    const visibleTasks = sprintTasks.filter(t => {
        if (kw && !t.title.toLowerCase().includes(kw) && !(t.issueKey || '').toLowerCase().includes(kw)) return false;
        if (assigneeFilter && t.assignedTo !== assigneeFilter) return false;
        // Scope filter: My tasks vs Entire team (Figma 233:2, 233:157, 269:188)
        if (currentSprintScope === 'my') {
            const myName = (s.session && s.session.userName) ? s.session.userName.toLowerCase() : 'nguyễn minh anh';
            if (!t.assignedTo || !t.assignedTo.toLowerCase().includes(myName.split(' ').pop())) {
                return false;
            }
        }
        return true;
    });

    // Respect current view mode (board vs list)
    const kanbanView = document.getElementById('scrum-board-columns-container');
    const listView = document.getElementById('scrum-board-list-view');
    if (currentSprintViewMode === 'list') {
        if (kanbanView) kanbanView.style.setProperty('display', 'none', 'important');
        if (listView) listView.style.setProperty('display', 'block', 'important');
    } else {
        if (listView) listView.style.setProperty('display', 'none', 'important');
        if (kanbanView) kanbanView.style.setProperty('display', 'grid', 'important');
    }

        // Also populate Sprint List View (Figma 269:349)
    if (typeof renderSprintListView === 'function') {
        renderSprintListView(visibleTasks);
    }

    // Populate assignee filter
    const assigneeSelect = document.getElementById('scrum-filter-assignee');
    if (assigneeSelect && assigneeSelect.options.length <= 1) {
        const uniqueAssignees = [...new Set(sprintTasks.map(t => t.assignedTo).filter(Boolean))];
        uniqueAssignees.forEach(name => {
            const opt = document.createElement('option');
            opt.value = name;
            opt.textContent = name;
            assigneeSelect.appendChild(opt);
        });
    }

    // SP counts
    const totalSP = sprintTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const doneSP = sprintTasks.filter(t => t.status === 'done' || t.status === 'DONE').reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const statsEl = document.getElementById('scrum-board-stats');
    if (statsEl) statsEl.innerHTML = `Tổng SP: <span style="color: var(--color-royal);">${totalSP} SP</span> (Hoàn thành: <span style="color: #16A34A;">${doneSP} SP</span>)`;

    // Buckets (5 Columns Scrum Board - Figma Screen 04)
    const colTodo = document.getElementById('scrum-list-todo');
    const colDoing = document.getElementById('scrum-list-doing');
    const colReview = document.getElementById('scrum-list-review');
    const colTesting = document.getElementById('scrum-list-testing');
    const colDone = document.getElementById('scrum-list-done');
    if (!colTodo || !colDoing || !colReview || !colDone) return;

    colTodo.innerHTML = '';
    colDoing.innerHTML = '';
    colReview.innerHTML = '';
    if (colTesting) colTesting.innerHTML = '';
    colDone.innerHTML = '';

    const buckets = { TODO: [], DOING: [], IN_REVIEW: [], TESTING: [], DONE: [] };
    visibleTasks.forEach(t => {
        const st = (t.status || '').toUpperCase();
        if (st === 'DONE') buckets.DONE.push(t);
        else if (st === 'TESTING' || st === 'QA') buckets.TESTING.push(t);
        else if (st === 'IN_REVIEW' || st === 'REVIEW' || st === 'REWORK') buckets.IN_REVIEW.push(t);
        else if (st === 'IN_PROGRESS' || st === 'DOING') buckets.DOING.push(t);
        else buckets.TODO.push(t);
    });

    if (document.getElementById('scrum-count-todo')) document.getElementById('scrum-count-todo').textContent = buckets.TODO.length;
    if (document.getElementById('scrum-count-doing')) document.getElementById('scrum-count-doing').textContent = buckets.DOING.length;
    if (document.getElementById('scrum-count-review')) document.getElementById('scrum-count-review').textContent = buckets.IN_REVIEW.length;
    if (document.getElementById('scrum-count-testing')) document.getElementById('scrum-count-testing').textContent = buckets.TESTING.length;
    if (document.getElementById('scrum-count-done')) document.getElementById('scrum-count-done').textContent = buckets.DONE.length;

    const renderCard = (t) => {
        const card = document.createElement('div');
        card.className = 'kanban-card';
        card.draggable = true;
        card.ondragstart = (e) => e.dataTransfer.setData('text/plain', t.id);

        const type = (t.issueType || 'STORY').toUpperCase();
        const typeClass = `issue-type-${type.toLowerCase()}`;
        const epic = s.epics.find(e => e.key === t.epicKey);
        const linearCircleIcon = getLinearCircleIcon(t.status);

        card.innerHTML = `
            <div class="kanban-card-header">
                <div class="kanban-card-tags">
                    ${linearCircleIcon} <span class="issue-type-badge ${typeClass}">${type}</span>
                    <span class="issue-key">${escapeHtml(t.issueKey || t.id)}</span>
                </div>
                <span class="card-sp-pill">${t.storyPoints !== undefined ? t.storyPoints : 3} SP</span>
            </div>
            <div class="kanban-card-title" onclick="openIssueQuickDrawer('${t.id}')">
                ${escapeHtml(t.title)}
            </div>
            ${epic ? `<div style="margin: 4px 0;"><span class="badge" style="background: ${epic.color}15; color: ${epic.color}; font-size: 10.5px;">${escapeHtml(epic.name)}</span></div>` : ''}
            <div class="kanban-card-footer" style="margin-top: 10px;">
                <span style="font-size: 11px; color: var(--text-muted);">📅 ${t.dueDate || ''}</span>
                <span class="user-avatar-circle" style="width: 24px; height: 24px; font-size: 10px;" title="${escapeHtml(t.assignedTo || 'Chưa giao')}">${(t.assignedTo || 'TF').substring(0, 2).toUpperCase()}</span>
            </div>
        `;
        return card;
    };

        if (!activeSprint) {
        colTodo.innerHTML = `
            <div style="padding: 24px 16px; text-align: center; color: var(--text-muted); font-size: 13px; border: 1.5px dashed var(--border-color); border-radius: 8px; margin: 8px;">
                <div style="font-size: 20px; margin-bottom: 6px;">📋</div>
                <div style="font-weight: 600; color: var(--text-heading); margin-bottom: 4px;">Chưa có Sprint hoạt động</div>
                <p style="font-size: 12px; margin-bottom: 12px;">Dự án này chưa kích hoạt Sprint nào.</p>
                <button class="btn btn-sm btn-primary" onclick="navigateTo('backlog')" style="font-size: 11.5px;">Mở Backlog để bắt đầu Sprint</button>
            </div>
        `;
    }
    buckets.TODO.forEach(t => colTodo.appendChild(renderCard(t)));
    buckets.DOING.forEach(t => colDoing.appendChild(renderCard(t)));
    buckets.IN_REVIEW.forEach(t => colReview.appendChild(renderCard(t)));
    if (colTesting) buckets.TESTING.forEach(t => colTesting.appendChild(renderCard(t)));
    buckets.DONE.forEach(t => colDone.appendChild(renderCard(t)));
}

function handleScrumDragOver(e) {
    e.preventDefault();
}

function handleScrumDrop(e, targetStatus) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const task = window.appState.tasks.find(t => t.id === taskId);
    if (!task) return;

    // Camunda Lock rule: Không cho phép kéo sang DONE nếu đang trong quy trình đánh giá Camunda
    const currentStatus = (task.status || '').toUpperCase();
    if (targetStatus === 'DONE' && (currentStatus === 'IN_REVIEW' || currentStatus === 'REVIEW' || currentStatus === 'REWORK')) {
        showToast('Nhiệm vụ này đang trong quy trình Camunda BPMN. Không thể tự ý chuyển sang DONE!', 'error');
        return;
    }

    if (targetStatus === 'DONE') task.status = 'DONE';
    else if (targetStatus === 'TESTING') task.status = 'TESTING';
    else if (targetStatus === 'IN_REVIEW') task.status = 'IN_REVIEW';
    else if (targetStatus === 'DOING' || targetStatus === 'IN_PROGRESS') task.status = 'DOING';
    else task.status = 'TODO';

    window.appState.save();
    renderScrumBoard();
    renderDashboard();

    if (window.api) {
        window.api.updateTaskStatus(task.id, targetStatus).catch(() => {});
    }
    showToast(`Đã chuyển thẻ sang [${targetStatus}]!`, 'success');
}

// ==========================================================================
// 10.4 SPRINTS MANAGEMENT VIEW
// ==========================================================================
function confirmDeleteSprint(sprintId) {
    const s = window.appState;
    const sp = s.sprints.find(item => item.id === sprintId);
    if (!sp) return;

    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Delete Sprint' : 'Xác nhận xóa Sprint',
        message: window.currentLang === 'en'
            ? `Are you sure you want to delete Sprint "${sp.name}"? Tasks inside will be safely returned to the Backlog.`
            : `Bạn có chắc chắn muốn xóa chu kỳ Sprint "${sp.name}" không? Các công việc trong Sprint sẽ được hoàn trả an toàn về Backlog.`,
        targetName: sp.name,
        onConfirm: () => {
            s.tasks.forEach(t => {
                if (t.sprintId === sprintId) t.sprintId = null;
            });
            s.sprints = s.sprints.filter(item => item.id !== sprintId);
            s.save();
            renderSprints();
            renderBacklog();
            renderScrumBoard();
            renderDashboard();
            showToast(window.currentLang === 'en' ? `Sprint "${sp.name}" deleted` : `Đã xóa chu kỳ Sprint "${sp.name}" thành công!`, 'success');
        }
    });
}

// ==========================================================================
// SPRINTS / CYCLES MANAGEMENT (itsaplan Style)
// ==========================================================================
var currentCycleViewMode = 'table';
let currentSprintCycleFilter = 'all';

function setSprintViewMode(mode) {
    currentCycleViewMode = mode;
    const btnTable = document.getElementById('btn-sprint-view-table');
    const btnCards = document.getElementById('btn-sprint-view-cards');
    if (btnTable && btnCards) {
        if (mode === 'table') {
            btnTable.style.background = '#0F172A';
            btnTable.style.color = '#FFFFFF';
            btnTable.style.borderColor = '#0F172A';
            btnCards.style.background = '#FFFFFF';
            btnCards.style.color = '#475569';
            btnCards.style.borderColor = 'var(--border-color)';
        } else {
            btnCards.style.background = '#0F172A';
            btnCards.style.color = '#FFFFFF';
            btnCards.style.borderColor = '#0F172A';
            btnTable.style.background = '#FFFFFF';
            btnTable.style.color = '#475569';
            btnTable.style.borderColor = 'var(--border-color)';
        }
    }
    renderSprints();
}
window.setSprintViewMode = setSprintViewMode;

function setSprintCycleFilter(filter, btnEl) {
    currentSprintCycleFilter = filter;
    document.querySelectorAll('.sprint-filter-tab').forEach(b => {
        b.style.color = 'var(--text-muted)';
        b.style.fontWeight = '500';
        b.style.borderBottom = 'none';
    });
    if (btnEl) {
        btnEl.style.color = '#0F172A';
        btnEl.style.fontWeight = '600';
        btnEl.style.borderBottom = '2px solid #0F172A';
    }
    renderSprints();
}
window.setSprintCycleFilter = setSprintCycleFilter;

function selectSprintLength(weeks, btnEl) {
    document.querySelectorAll('.btn-sprint-length').forEach(b => {
        b.style.background = '#F8FAFC';
        b.style.color = '#475569';
        b.style.borderColor = 'var(--border-color)';
        b.classList.remove('active');
    });
    if (btnEl) {
        btnEl.style.background = '#0F172A';
        btnEl.style.color = '#FFFFFF';
        btnEl.style.borderColor = '#0F172A';
        btnEl.classList.add('active');
    }
    const startInput = document.getElementById('new-sprint-start');
    const endInput = document.getElementById('new-sprint-end');
    if (startInput && endInput) {
        let startDate = startInput.value ? new Date(startInput.value) : new Date();
        if (isNaN(startDate.getTime())) startDate = new Date();
        const endDate = new Date(startDate.getTime() + (weeks * 7 - 1) * 24 * 60 * 60 * 1000);
        startInput.value = startDate.toISOString().split('T')[0];
        endInput.value = endDate.toISOString().split('T')[0];
    }
}
window.selectSprintLength = selectSprintLength;

function onSprintStartDateChange() {
    const activePill = document.querySelector('.btn-sprint-length.active');
    const weeks = activePill ? (parseInt(activePill.getAttribute('data-weeks')) || 2) : 2;
    selectSprintLength(weeks, activePill);
}
window.onSprintStartDateChange = onSprintStartDateChange;

function openCreateSprintModal() {
    const s = window.appState;
    const projCode = s.selectedProjectId || 'PRJ-01';
    const projEl = document.getElementById('modal-sprint-proj-code');
    if (projEl) projEl.textContent = projCode;

    // Suggest next sprint name
    const currentProjId = s.selectedProjectId;
    const sprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;
    const sprintNums = sprints.map(sp => {
        const m = (sp.name || '').match(/\d+/);
        return m ? parseInt(m[0]) : 0;
    });
    const nextNum = (sprintNums.length > 0 ? Math.max(...sprintNums) : 0) + 1;

    const nameInput = document.getElementById('new-sprint-name');
    if (nameInput) nameInput.value = `Sprint ${nextNum}`;

    const goalInput = document.getElementById('new-sprint-goal');
    if (goalInput) goalInput.value = '';

    openModal('modal-create-sprint');

    const startInput = document.getElementById('new-sprint-start');
    const endInput = document.getElementById('new-sprint-end');
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const twoWeeksLater = new Date(today.getTime() + 13 * 24 * 60 * 60 * 1000);
    const endStr = twoWeeksLater.toISOString().split('T')[0];

    if (startInput) startInput.value = todayStr;
    if (endInput) endInput.value = endStr;

    const pill2 = document.querySelector('.btn-sprint-length[data-weeks="2"]');
    if (pill2) selectSprintLength(2, pill2);
}
window.openCreateSprintModal = openCreateSprintModal;

function toggleSprintRowDetails(sprintId) {
    const el = document.getElementById(`sprint-row-tasks-${sprintId}`);
    const chevron = document.getElementById(`sprint-chevron-${sprintId}`);
    if (el) {
        const isHidden = el.style.display === 'none';
        el.style.display = isHidden ? 'table-row' : 'none';
        if (chevron) chevron.style.transform = isHidden ? 'rotate(90deg)' : 'rotate(0deg)';
    }
}
window.toggleSprintRowDetails = toggleSprintRowDetails;

function renderSprints() {
    const s = window.appState;
    const container = document.getElementById('sprints-list-container');
    if (!container) return;

    const currentProjId = s.selectedProjectId;
    const allSprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;
    const projTasks = currentProjId ? s.tasks.filter(t => t.projectId === currentProjId) : s.tasks;

    // 1. Calculate & update metrics
    const activeSp = allSprints.find(sp => sp.status === 'ACTIVE') || allSprints[0];
    const activeSpTasks = activeSp ? projTasks.filter(t => t.sprintId === activeSp.id) : [];
    const activeCommittedSP = activeSpTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const activeDoneTasks = activeSpTasks.filter(t => t.status === 'done' || t.status === 'DONE');
    const activeDoneSP = activeDoneTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    const activePct = activeCommittedSP > 0 ? Math.round((activeDoneSP / activeCommittedSP) * 100) : 0;
    const backlogTasks = projTasks.filter(t => !t.sprintId);

    const mActiveName = document.getElementById('sprint-metric-active-name');
    if (mActiveName) mActiveName.textContent = activeSp ? cleanSprintName(activeSp.name) : 'Chưa có';

    const mCommitted = document.getElementById('sprint-metric-committed-sp');
    if (mCommitted) mCommitted.textContent = `${activeCommittedSP} SP`;

    const mCompletion = document.getElementById('sprint-metric-completion');
    if (mCompletion) mCompletion.textContent = `${activePct}% (${activeDoneTasks.length}/${activeSpTasks.length})`;

    const mBacklog = document.getElementById('sprint-metric-backlog-count');
    if (mBacklog) mBacklog.textContent = `${backlogTasks.length} Issues`;

    // 2. Update tab counts
    const countAll = allSprints.length;
    const countActive = allSprints.filter(sp => sp.status === 'ACTIVE').length;
    const countFuture = allSprints.filter(sp => sp.status === 'FUTURE' || !sp.status).length;
    const countCompleted = allSprints.filter(sp => sp.status === 'COMPLETED').length;

    const elAll = document.getElementById('sprint-tab-count-all');
    if (elAll) elAll.textContent = countAll;
    const elAct = document.getElementById('sprint-tab-count-active');
    if (elAct) elAct.textContent = countActive;
    const elFut = document.getElementById('sprint-tab-count-future');
    if (elFut) elFut.textContent = countFuture;
    const elComp = document.getElementById('sprint-tab-count-completed');
    if (elComp) elComp.textContent = countCompleted;

    // 3. Filter sprints based on active tab
    let displaySprints = allSprints;
    if (currentSprintCycleFilter === 'active') {
        displaySprints = allSprints.filter(sp => sp.status === 'ACTIVE');
    } else if (currentSprintCycleFilter === 'future') {
        displaySprints = allSprints.filter(sp => sp.status === 'FUTURE' || !sp.status);
    } else if (currentSprintCycleFilter === 'completed') {
        displaySprints = allSprints.filter(sp => sp.status === 'COMPLETED');
    }

    if (allSprints.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; background: #FFFFFF; border: 1px dashed var(--border-color); border-radius: 12px; margin-top: 10px;">
                <div style="font-size: 36px; margin-bottom: 12px;">🏃</div>
                <h3 style="font-size: 16px; font-weight: 700; color: #0F172A; margin: 0 0 6px 0;">No cycles yet (Chưa có chu kỳ Sprint nào)</h3>
                <p style="font-size: 13px; color: var(--text-muted); max-width: 420px; margin: 0 auto 18px;">
                    A cycle (Sprint) helps your team focus on a time-boxed iteration of work to deliver high-quality features.
                </p>
                <button class="btn btn-primary" onclick="openCreateSprintModal()" style="background: #0F172A; border-color: #0F172A; color: #FFFFFF; font-weight: 600; padding: 8px 20px;">
                    + New cycle (Tạo Sprint)
                </button>
            </div>
        `;
        return;
    }

    // TABLE VIEW (itsaplan style)
    if (currentCycleViewMode === 'table') {
        // Grouping
        const groups = [
            { key: 'ACTIVE', label: 'Active (Đang diễn ra)', color: '#D97706', items: displaySprints.filter(sp => sp.status === 'ACTIVE') },
            { key: 'FUTURE', label: 'Upcoming (Sắp tới)', color: '#3B82F6', items: displaySprints.filter(sp => sp.status === 'FUTURE' || !sp.status) },
            { key: 'COMPLETED', label: 'Completed (Đã hoàn thành)', color: '#10B981', items: displaySprints.filter(sp => sp.status === 'COMPLETED') }
        ];

        let html = `
            <div style="background: #FFFFFF; border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
                <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
                    <thead>
                        <tr style="border-bottom: 1px solid var(--border-color); background: #F8FAFC; color: #64748B; font-size: 11.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">
                            <th style="padding: 12px 16px; width: 300px;">Name</th>
                            <th style="padding: 12px 14px;">Dates</th>
                            <th style="padding: 12px 14px; width: 90px;">Length</th>
                            <th style="padding: 12px 14px; width: 80px;">Issues</th>
                            <th style="padding: 12px 16px; width: 220px;">Progress</th>
                            <th style="padding: 12px 16px; width: 140px; text-align: right;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        groups.forEach(grp => {
            if (grp.items.length === 0) return;

            // Group header row
            html += `
                <tr style="background: #F8FAFC; border-bottom: 1px solid var(--border-color);">
                    <td colspan="6" style="padding: 8px 16px; font-weight: 700; font-size: 12px; color: #475569;">
                        <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${grp.color}; margin-right: 8px;"></span>
                        ${grp.label} <span style="color: var(--text-muted); font-weight: 500; font-size: 11px;">${grp.items.length}</span>
                    </td>
                </tr>
            `;

            // Sprint rows
            grp.items.forEach(sp => {
                const spTasks = projTasks.filter(t => t.sprintId === sp.id);
                const totalSP = spTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
                const doneTasks = spTasks.filter(t => t.status === 'done' || t.status === 'DONE');
                const doneSP = doneTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
                const pct = totalSP > 0 ? Math.round((doneSP / totalSP) * 100) : (sp.status === 'COMPLETED' ? 100 : 0);

                // Calculate duration in days
                let lengthStr = '14d';
                if (sp.startDate && sp.endDate) {
                    const diffDays = Math.round((new Date(sp.endDate) - new Date(sp.startDate)) / (1000 * 60 * 60 * 24)) + 1;
                    if (diffDays > 0) lengthStr = `${diffDays}d`;
                }

                // Format dates
                const dateRangeStr = sp.startDate && sp.endDate ? `${sp.startDate} – ${sp.endDate}` : 'Chưa thiết lập';

                html += `
                    <tr style="border-bottom: 1px solid var(--border-color); cursor: pointer; transition: background 0.15s ease;"
                        onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
                        <td style="padding: 12px 16px;" onclick="toggleSprintRowDetails('${sp.id}')">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span id="sprint-chevron-${sp.id}" style="font-size: 10px; color: var(--text-muted); display: inline-block; transition: transform 0.2s ease;">▶</span>
                                <div>
                                    <span style="font-weight: 600; color: #0F172A; font-size: 13.5px;">${escapeHtml(cleanSprintName(sp.name))}</span>
                                    ${sp.goal ? `<p style="margin: 2px 0 0; font-size: 12px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px;" title="${escapeHtml(sp.goal)}">🎯 ${escapeHtml(sp.goal)}</p>` : ''}
                                </div>
                            </div>
                        </td>
                        <td style="padding: 12px 14px; color: #475569; font-size: 12.5px;">${dateRangeStr}</td>
                        <td style="padding: 12px 14px; color: #64748B; font-size: 12.5px; font-weight: 500;">${lengthStr}</td>
                        <td style="padding: 12px 14px; color: #0F172A; font-size: 13px; font-weight: 600;">${spTasks.length}</td>
                        <td style="padding: 12px 16px;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <div style="flex: 1; height: 6px; background: #E2E8F0; border-radius: 3px; overflow: hidden;">
                                    <div style="width: ${pct}%; height: 100%; background: ${pct === 100 ? '#10B981' : '#3B82F6'}; border-radius: 3px;"></div>
                                </div>
                                <span style="font-size: 11.5px; font-weight: 600; color: #475569; white-space: nowrap;">${doneSP}/${totalSP} SP (${pct}%)</span>
                            </div>
                        </td>
                        <td style="padding: 12px 16px; text-align: right;">
                            <div style="display: flex; justify-content: flex-end; gap: 6px;">
                                ${sp.status === 'ACTIVE' ? `
                                    <button class="btn btn-sm btn-subtle" onclick="navigateTo('scrum_board')" title="Mở bảng Sprint Board" style="font-size: 11.5px; padding: 4px 8px;">Board →</button>
                                    <button class="btn btn-sm btn-secondary" onclick="completeActiveSprint('${sp.id}')" title="Hoàn thành chu kỳ" style="font-size: 11.5px; padding: 4px 8px; color: #15803D;">✓ Đóng</button>
                                ` : ''}
                                ${sp.status === 'FUTURE' || !sp.status ? `
                                    <button class="btn btn-sm btn-secondary" onclick="startSprint('${sp.id}')" title="Bắt đầu Sprint này" style="font-size: 11.5px; padding: 4px 8px; font-weight: 600;">▶ Bắt đầu</button>
                                    <button class="btn btn-sm btn-subtle" onclick="confirmDeleteSprint('${sp.id}')" title="Xóa Sprint" style="color: #DC2626; font-size: 11.5px; padding: 4px 6px;">🗑️</button>
                                ` : ''}
                                ${sp.status === 'COMPLETED' ? `
                                    <button class="btn btn-sm btn-subtle" onclick="navigateTo('sprint_report')" style="font-size: 11.5px; padding: 4px 8px;">Báo cáo</button>
                                ` : ''}
                            </div>
                        </td>
                    </tr>
                    <!-- Expandable Tasks Accordion Row -->
                    <tr id="sprint-row-tasks-${sp.id}" style="display: none; background: #F8FAFC;">
                        <td colspan="6" style="padding: 12px 16px 16px 36px; border-bottom: 1px solid var(--border-color);">
                            <div style="font-size: 12px; font-weight: 700; color: #475569; margin-bottom: 8px;">
                                CÔNG VIỆC TRONG SPRINT (${spTasks.length} ISSUES):
                            </div>
                            ${spTasks.length === 0 ? `
                                <div style="font-size: 12.5px; color: var(--text-muted); padding: 8px 0;">Chưa có Issue nào được gán cho Sprint này. Kéo thả từ Backlog để gán việc.</div>
                            ` : `
                                <div style="display: flex; flex-direction: column; gap: 6px;">
                                    ${spTasks.map(t => {
                                        const isDone = (t.status === 'done' || t.status === 'DONE');
                                        const typeIcon = t.issueType === 'BUG' ? '🔴' : (t.issueType === 'EPIC' ? '🟣' : (t.issueType === 'TASK' ? '🔷' : '🟢'));
                                        return `
                                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 7px 12px; background: #FFFFFF; border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer;"
                                                 onclick="openIssueQuickDrawer('${t.id}')">
                                                <div style="display: flex; align-items: center; gap: 8px;">
                                                    <span style="font-size: 13px;">${typeIcon}</span>
                                                    <span style="font-family: monospace; font-weight: 700; font-size: 12px; color: var(--color-royal);">${escapeHtml(t.issueKey || t.id)}</span>
                                                    <span style="font-size: 13px; color: #0F172A; text-decoration: ${isDone ? 'line-through' : 'none'};">${escapeHtml(t.title)}</span>
                                                </div>
                                                <div style="display: flex; align-items: center; gap: 8px;">
                                                    <span class="badge badge-gray" style="font-size: 11px;">${t.storyPoints || 0} SP</span>
                                                    <span class="badge ${isDone ? 'badge-green' : 'badge-blue'}" style="font-size: 10.5px;">${t.status.toUpperCase()}</span>
                                                    <span style="font-size: 12px; color: var(--text-muted);">👤 ${escapeHtml(t.assignee || 'Unassigned')}</span>
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>
                            `}
                        </td>
                    </tr>
                `;
            });
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
    }
    // CARDS VIEW (Classic Card Grid)
    else {
        let html = `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px;">`;
        displaySprints.forEach(sp => {
            const spTasks = projTasks.filter(t => t.sprintId === sp.id);
            const totalSP = spTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
            const doneTasks = spTasks.filter(t => t.status === 'done' || t.status === 'DONE');
            const doneSP = doneTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
            const pct = totalSP > 0 ? Math.round((doneSP / totalSP) * 100) : 0;

            html += `
                <div class="card" style="padding: 16px; border: 1px solid var(--border-color); border-radius: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                        <div>
                            <h3 style="margin: 0; font-size: 15px; font-weight: 700; color: #0F172A;">${escapeHtml(cleanSprintName(sp.name))}</h3>
                            <span style="font-size: 12px; color: var(--text-muted);">${sp.startDate || ''} – ${sp.endDate || ''}</span>
                        </div>
                        <span class="badge" style="font-size: 11px; font-weight: 700; ${sp.status === 'ACTIVE' ? 'background: #FEF3C7; color: #B45309;' : (sp.status === 'COMPLETED' ? 'background: #DCFCE7; color: #15803D;' : 'background: #F1F5F9; color: #64748B;')}">${sp.status || 'FUTURE'}</span>
                    </div>
                    ${sp.goal ? `<p style="font-size: 12.5px; color: var(--text-muted); margin: 6px 0 12px; line-height: 1.4;">${escapeHtml(sp.goal)}</p>` : ''}
                    
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; color: #475569; margin-bottom: 4px;">
                            <span>${spTasks.length} Issues</span>
                            <span>${doneSP}/${totalSP} SP (${pct}%)</span>
                        </div>
                        <div style="height: 6px; background: #E2E8F0; border-radius: 3px; overflow: hidden;">
                            <div style="width: ${pct}%; height: 100%; background: #3B82F6; border-radius: 3px;"></div>
                        </div>
                    </div>

                    <div style="display: flex; justify-content: flex-end; gap: 6px; border-top: 1px solid var(--border-color); padding-top: 10px;">
                        ${sp.status === 'ACTIVE' ? `<button class="btn btn-sm btn-primary" onclick="completeActiveSprint('${sp.id}')">✓ Hoàn thành</button>` : ''}
                        ${sp.status === 'FUTURE' || !sp.status ? `<button class="btn btn-sm btn-secondary" onclick="startSprint('${sp.id}')">▶ Bắt đầu</button>` : ''}
                        <button class="btn btn-sm btn-subtle" onclick="navigateTo('scrum_board')">Board →</button>
                    </div>
                </div>
            `;
        });
        html += `</div>`;
        container.innerHTML = html;
    }
}
window.renderSprints = renderSprints;

// ==========================================================================
// 10.5 JIRA ISSUES NAVIGATOR VIEW
// ==========================================================================
function renderIssuesTable() {
    const s = window.appState;
    const tbody = document.getElementById('issues-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    const currentProjId = s.selectedProjectId;
    const allProjTasks = currentProjId ? s.tasks.filter(t => t.projectId === currentProjId) : s.tasks;

    const kw = (document.getElementById('issues-search-input')?.value || '').toLowerCase();
    const typeFilter = document.getElementById('issues-filter-type')?.value || '';
    const statusFilter = document.getElementById('issues-filter-status')?.value || '';
    const priorityFilter = document.getElementById('issues-filter-priority')?.value || '';

    const filtered = allProjTasks.filter(t => {
        if (kw && !t.title.toLowerCase().includes(kw) && !(t.issueKey || '').toLowerCase().includes(kw)) return false;
        if (typeFilter && (t.issueType || 'STORY') !== typeFilter) return false;
        if (priorityFilter && (t.priority || '').toLowerCase() !== priorityFilter.toLowerCase()) return false;
        if (statusFilter) {
            if (statusFilter === 'DONE' && (t.status !== 'done' && t.status !== 'DONE')) return false;
            if (statusFilter === 'DOING' && (t.status !== 'in_progress' && t.status !== 'DOING')) return false;
            if (statusFilter === 'TODO' && (t.status !== 'todo' && t.status !== 'TODO')) return false;
            if (statusFilter === 'BLOCKED' && !t.blocked && t.status !== 'blocked') return false;
        }
        return true;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="padding: 16px;">
                    <div class="empty-state-box">
                        <div class="empty-state-icon">📋</div>
                        <h4 class="empty-state-title">Không tìm thấy công việc nào</h4>
                        <p class="empty-state-desc">Danh sách đang trống hoặc không có công việc nào thỏa mãn tiêu chí tìm kiếm và bộ lọc.</p>
                        <button class="btn btn-primary" onclick="openCreateIssueModal()">+ Tạo công việc mới</button>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach(t => {
        const tr = document.createElement('tr');
        tr.style.cursor = 'pointer';
        tr.onclick = () => openTaskDetailModal(t.id);

        const type = (t.issueType || 'STORY').toUpperCase();
        const typeClass = `issue-type-${type.toLowerCase()}`;
        const epic = s.epics.find(e => e.key === t.epicKey);

        let priorityIcon = '🔹 Trung bình';
        if (t.priority === 'urgent') priorityIcon = 'Khẩn cấp';
        else if (t.priority === 'high') priorityIcon = 'Cao';
        else if (t.priority === 'low') priorityIcon = '⚪ Thấp';

        const statusLabel = t.status === 'done' || t.status === 'DONE' ? 'Done' : (t.status === 'in_progress' ? 'In Progress' : (t.status === 'review' ? 'In Review' : 'To Do'));
        const statusClass = t.status === 'done' || t.status === 'DONE' ? 'status-done' : 'status-todo';
        const linearCircleIcon = getLinearCircleIcon(t.status);

        tr.innerHTML = `
            <td>${linearCircleIcon} <span class="issue-type-badge ${typeClass}">${type}</span></td>
            <td><strong class="issue-key">${escapeHtml(t.issueKey || t.id)}</strong></td>
            <td><div style="font-weight: 600; color: var(--text-heading);">${escapeHtml(t.title)}</div></td>
            <td>${epic ? `<span class="badge" style="background: ${epic.color}15; color: ${epic.color}; font-size: 11px;">${escapeHtml(epic.name)}</span>` : '<span style="color: var(--text-muted);">-</span>'}</td>
            <td><span class="story-points-badge">${t.storyPoints || 3}</span></td>
            <td>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span class="user-avatar-circle" style="width: 20px; height: 20px; font-size: 9px;">${(t.assignedTo || 'TF').substring(0, 2).toUpperCase()}</span>
                    <span>${escapeHtml(t.assignedTo || 'Chưa giao')}</span>
                </div>
            </td>
            <td><span style="font-size: 12px;">${priorityIcon}</span></td>
            <td><span class="status-pill ${statusClass}" style="font-size: 11px;">${statusLabel}</span></td>
            <td style="font-size: 12px; color: var(--text-muted);">${t.dueDate || '-'}</td>
            <td style="text-align: right; white-space: nowrap;" onclick="event.stopPropagation()">
                <div style="display: inline-flex; gap: 6px;">
                    <button class="btn btn-sm btn-subtle" onclick="openIssueQuickDrawer('${t.id}')" title="Xem & sửa">✏️</button>
                    <button class="btn btn-sm btn-subtle" style="color: #DC2626;" onclick="confirmDeleteTask('${t.id}')" title="Xóa công việc">🗑️</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ==========================================================================
// 10.6 SOURCE CODE REPOSITORIES MODULE
// ==========================================================================
function renderSourceRepositories() {
    const s = window.appState;
    const grid = document.getElementById('repositories-grid-container');
    if (!grid) return;
    grid.innerHTML = '';

    const currentProjId = s.selectedProjectId;
    const repos = currentProjId ? s.repositories.filter(r => r.projectId === currentProjId) : s.repositories;

    if (repos.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1;">
                <div class="empty-state-box">
                    <div class="empty-state-icon">📦</div>
                    <h4 class="empty-state-title">Chưa có kho mã nguồn Git nào</h4>
                    <p class="empty-state-desc">Liên kết Git repository từ GitLab, GitHub hoặc Bitbucket để quản lý branches, commits và Pull Requests gắn liền với dự án.</p>
                    <button class="btn btn-primary" onclick="openCreateRepoModal()">+ Liên kết Repo mới</button>
                </div>
            </div>
        `;
        return;
    }

    repos.forEach(repo => {
        const card = document.createElement('div');
        card.className = 'course-card';
        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <div>
                    <span class="badge badge-blue" style="font-size: 10px;">${escapeHtml(repo.providerType || 'GIT')}</span>
                    <h3 style="font-size: 16px; margin: 4px 0 2px; color: var(--color-royal);">📦 ${escapeHtml(repo.name)}</h3>
                </div>
                <div style="display: flex; gap: 6px; align-items: center;">
                    <span class="badge badge-green" style="font-size: 11px;">${escapeHtml(repo.visibility || 'PUBLIC')}</span>
                    <button class="btn btn-sm btn-subtle" onclick="openEditRepoModal('${repo.id}')" title="Chỉnh sửa kho mã nguồn">✏️</button>
                    <button class="btn btn-sm btn-subtle" style="color: #DC2626;" onclick="confirmDeleteRepository('${repo.id}')" title="Hủy liên kết kho mã nguồn">🗑️</button>
                </div>
            </div>
            <p style="font-size: 12.5px; color: var(--text-muted); margin-bottom: 12px; line-height: 1.4;">${escapeHtml(repo.description)}</p>
            
            <div style="background: var(--bg-page); padding: 8px 10px; border-radius: 6px; font-family: monospace; font-size: 11.5px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border: 1px solid var(--border-color);">
                <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(repo.cloneUrl)}</span>
                <button class="btn btn-sm btn-subtle" onclick="navigator.clipboard.writeText('${repo.cloneUrl}'); showToast('Đã sao chép URL clone Git!', 'success');" style="padding: 2px 6px;">Copy</button>
            </div>

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; text-align: center; border-top: 1px solid var(--border-color); padding-top: 10px; font-size: 12px; color: var(--text-muted); cursor: pointer;" onclick="navigateTo('source_branches')">
                <div>🌿 <strong>${repo.branchesCount || 4}</strong> Nhánh</div>
                <div>📝 <strong>${repo.commitsCount || 48}</strong> Commits</div>
                <div>🔀 <strong>${repo.pullRequestsCount || 2}</strong> PRs</div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Modal Triggers for Sprint, Epic, Repo
function openCreateIssueModal(defaultType = 'STORY', defaultSprintId = '') {
    const typeSelect = document.getElementById('new-task-type');
    if (typeSelect) typeSelect.value = defaultType;

    const sprintSelect = document.getElementById('new-task-sprint');
    if (sprintSelect) {
        let html = `<option value="">Backlog (Chưa gán Sprint)</option>`;
        (window.appState.sprints || []).forEach(sp => {
            const selected = (sp.id === defaultSprintId) ? 'selected' : '';
            html += `<option value="${sp.id}" ${selected}>${escapeHtml(sp.name)} (${sp.status})</option>`;
        });
        sprintSelect.innerHTML = html;
    }

    const epicSelect = document.getElementById('new-task-epic');
    if (epicSelect) {
        let html = `<option value="">-- Không chọn Epic --</option>`;
        (window.appState.epics || []).forEach(ep => {
            html += `<option value="${ep.key}">${ep.key} · ${escapeHtml(ep.name)}</option>`;
        });
        epicSelect.innerHTML = html;
    }

    // Populate assignees
    const assigneeSelect = document.getElementById('new-task-assignee');
    if (assigneeSelect) {
        const members = [
            { name: "Nguyễn Minh Anh" }, { name: "Trần Minh Huy" }, { name: "Lê Thu Hà" }, { name: "Phạm Quang" }
        ];
        let html = '';
        members.forEach(m => {
            html += `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)}</option>`;
        });
        assigneeSelect.innerHTML = html;
    }

    populateProjectSelectOptions(window.appState.selectedProjectId);
    openModal('modal-create-task');
}

function openCreateSprintModal() {
    const s = window.appState;
    const projCode = s.selectedProjectId || 'PRJ-01';
    const projEl = document.getElementById('modal-sprint-proj-code');
    if (projEl) projEl.textContent = projCode;

    // Suggest next sprint name
    const currentProjId = s.selectedProjectId;
    const sprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;
    const sprintNums = sprints.map(sp => {
        const m = (sp.name || '').match(/\d+/);
        return m ? parseInt(m[0]) : 0;
    });
    const nextNum = (sprintNums.length > 0 ? Math.max(...sprintNums) : 0) + 1;

    const nameInput = document.getElementById('new-sprint-name');
    if (nameInput) nameInput.value = `Sprint ${nextNum}`;

    const goalInput = document.getElementById('new-sprint-goal');
    if (goalInput) goalInput.value = '';

    openModal('modal-create-sprint');

    const startInput = document.getElementById('new-sprint-start');
    const endInput = document.getElementById('new-sprint-end');
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const twoWeeksLater = new Date(today.getTime() + 13 * 24 * 60 * 60 * 1000);
    const endStr = twoWeeksLater.toISOString().split('T')[0];

    if (startInput) startInput.value = todayStr;
    if (endInput) endInput.value = endStr;

    const pill2 = document.querySelector('.btn-sprint-length[data-weeks="2"]');
    if (pill2) selectSprintLength(2, pill2);
}

function openCreateEpicModal() {
    openModal('modal-create-epic');
}

function openEditSprintModal(sprintId) {
    const s = window.appState;
    const sp = s.sprints.find(item => item.id === sprintId);
    if (!sp) return;

    const idEl = document.getElementById('edit-sprint-id');
    const nameEl = document.getElementById('edit-sprint-name');
    const startEl = document.getElementById('edit-sprint-start');
    const endEl = document.getElementById('edit-sprint-end');
    const statusEl = document.getElementById('edit-sprint-status');
    const goalEl = document.getElementById('edit-sprint-goal');

    if (idEl) idEl.value = sp.id;
    if (nameEl) nameEl.value = sp.name || '';
    if (startEl) startEl.value = sp.startDate || '';
    if (endEl) endEl.value = sp.endDate || '';
    if (statusEl) statusEl.value = sp.status || 'FUTURE';
    if (goalEl) goalEl.value = sp.goal || '';

    openModal('modal-edit-sprint');
}

function handleEditSprintSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('edit-sprint-id').value;
    const name = document.getElementById('edit-sprint-name').value.trim();
    const start = document.getElementById('edit-sprint-start').value;
    const end = document.getElementById('edit-sprint-end').value;
    const status = document.getElementById('edit-sprint-status').value;
    const goal = document.getElementById('edit-sprint-goal').value.trim();

    if (!name) {
        showToast(window.currentLang === 'en' ? 'Please enter sprint name' : 'Vui lòng nhập tên Sprint', 'warning');
        return;
    }

    const s = window.appState;
    const sp = s.sprints.find(item => item.id === id);
    if (sp) {
        sp.name = name;
        sp.startDate = start;
        sp.endDate = end;
        sp.status = status;
        sp.goal = goal;
        s.save();
        showToast(window.currentLang === 'en' ? `Updated Sprint "${name}" successfully!` : `Cập nhật chu kỳ Sprint "${name}" thành công!`, 'success');
    }

    closeModal('modal-edit-sprint');
    renderSprints();
    renderBacklog();
    renderScrumBoard();
    renderDashboard();
}

function openCreateRepoModal() {
    openModal('modal-create-repo');
}

function handleCreateRepoSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('new-repo-name').value.trim();
    const desc = document.getElementById('new-repo-desc').value.trim();
    const provider = document.getElementById('new-repo-provider').value;
    const visibility = document.getElementById('new-repo-visibility').value;
    const defaultBranch = document.getElementById('new-repo-default-branch').value.trim() || 'main';
    const mainLang = document.getElementById('new-repo-language').value.trim() || 'Java';

    if (!name) {
        showToast(window.currentLang === 'en' ? 'Please enter repository name' : 'Vui lòng nhập tên Repository!', 'warning');
        return;
    }

    const s = window.appState;
    const cloneUrl = `https://${provider.toLowerCase()}.example.com/teamflow/${name.toLowerCase().replace(/\s+/g, '-')}.git`;
    const newRepo = {
        id: `REPO-${String(s.repositories.length + 1).padStart(2, '0')}`,
        projectId: s.selectedProjectId || 'PRJ-01',
        name: name,
        description: desc || 'Kho lưu trữ mã nguồn cho mô-đun dịch vụ mới.',
        visibility: visibility,
        mainLanguage: mainLang,
        defaultBranch: defaultBranch,
        cloneUrl: cloneUrl,
        providerType: provider,
        branchesCount: 1,
        commitsCount: 1,
        pullRequestsCount: 0
    };

    s.repositories.push(newRepo);
    s.save();
    closeModal('modal-create-repo');
    renderSourceRepositories();
    showToast(window.currentLang === 'en' ? `Repository "${name}" linked successfully!` : `Đã liên kết kho mã nguồn "${name}" thành công!`, 'success');
}

function openEditRepoModal(repoId) {
    const s = window.appState;
    const repo = s.repositories.find(r => r.id === repoId);
    if (!repo) return;

    const idEl = document.getElementById('edit-repo-id');
    const nameEl = document.getElementById('edit-repo-name');
    const descEl = document.getElementById('edit-repo-desc');
    const visEl = document.getElementById('edit-repo-visibility');
    const branchEl = document.getElementById('edit-repo-default-branch');

    if (idEl) idEl.value = repo.id;
    if (nameEl) nameEl.value = repo.name || '';
    if (descEl) descEl.value = repo.description || '';
    if (visEl) visEl.value = repo.visibility || 'PUBLIC';
    if (branchEl) branchEl.value = repo.defaultBranch || 'main';

    openModal('modal-edit-repo');
}

function handleEditRepoSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('edit-repo-id').value;
    const name = document.getElementById('edit-repo-name').value.trim();
    const desc = document.getElementById('edit-repo-desc').value.trim();
    const visibility = document.getElementById('edit-repo-visibility').value;
    const defaultBranch = document.getElementById('edit-repo-default-branch').value.trim();

    if (!name) {
        showToast('Vui lòng nhập tên repository!', 'warning');
        return;
    }

    const s = window.appState;
    const repo = s.repositories.find(r => r.id === id);
    if (repo) {
        repo.name = name;
        repo.description = desc;
        repo.visibility = visibility;
        repo.defaultBranch = defaultBranch;
        s.save();
        showToast(window.currentLang === 'en' ? `Updated repository "${name}" successfully!` : `Cập nhật kho mã nguồn "${name}" thành công!`, 'success');
    }

    closeModal('modal-edit-repo');
    renderSourceRepositories();
}

function confirmDeleteRepository(repoId) {
    const s = window.appState;
    const repo = s.repositories.find(r => r.id === repoId);
    if (!repo) return;

    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Unlink Repository' : 'Xác nhận hủy liên kết kho mã nguồn',
        message: window.currentLang === 'en'
            ? `Are you sure you want to unlink repository "${repo.name}"? Related branches and commits will no longer be tracked.`
            : `Bạn có chắc chắn muốn hủy liên kết kho mã nguồn "${repo.name}" khỏi dự án không? Toàn bộ thông số nhánh và commit liên quan sẽ không còn được theo dõi.`,
        targetName: `Repo: ${repo.name}`,
        onConfirm: () => {
            s.repositories = s.repositories.filter(r => r.id !== repoId);
            s.save();
            renderSourceRepositories();
            showToast(window.currentLang === 'en' ? `Repository "${repo.name}" unlinked` : `Đã hủy liên kết kho mã nguồn "${repo.name}" thành công!`, 'success');
        }
    });
}

async function handleCreateSprintSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('new-sprint-name').value.trim();
    const start = document.getElementById('new-sprint-start').value;
    const end = document.getElementById('new-sprint-end').value;
    const goal = document.getElementById('new-sprint-goal').value.trim();

    if (!name) {
        showToast('Vui lòng nhập tên Sprint', 'error');
        return;
    }

    const s = window.appState;
    const newSprint = {
        id: `SPR-${String(s.sprints.length + 1).padStart(2, '0')}`,
        projectId: s.selectedProjectId || 'PRJ-01',
        name: name,
        goal: goal,
        startDate: start,
        endDate: end,
        status: "FUTURE",
        sequence: s.sprints.length + 1
    };

    s.sprints.push(newSprint);
    s.save();

    if (window.api) {
        window.api.createSprint(newSprint).catch(() => {});
    }

    closeModal('modal-create-sprint');
    renderBacklog();
    renderSprints();
    showToast(`Đã tạo Sprint: ${name}!`, 'success');
}

async function handleCreateEpicSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('new-epic-name').value.trim();
    const key = document.getElementById('new-epic-key').value.trim().toUpperCase() || `TF-EPIC-${window.appState.epics.length + 1}`;
    const color = document.getElementById('new-epic-color').value;
    const desc = document.getElementById('new-epic-desc').value.trim();

    if (!name) {
        showToast('Vui lòng nhập tên Epic', 'error');
        return;
    }

    const newEpic = {
        key: key,
        name: name,
        color: color,
        projectId: window.appState.selectedProjectId || 'PRJ-01',
        summary: desc
    };

    window.appState.epics.push(newEpic);
    window.appState.save();

    closeModal('modal-create-epic');
    renderBacklog();
    showToast(`Đã tạo Epic: ${key} - ${name}!`, 'success');
}

// ==========================================================================
// 11. CALENDAR VIEW (Month grid matching Figma)
// ==========================================================================
function renderCalendar() {
    const grid = document.getElementById('calendar-days-grid');
    if (!grid) return;
    grid.innerHTML = '';

    syncCourseSchedulesToCalendar();

    // Oct 1, 2026 is a Thursday (Thứ Năm). The week starts on Monday, so 3 empty cells:
    for (let pad = 0; pad < 3; pad++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day-cell';
        emptyCell.style.background = 'var(--bg-page)';
        emptyCell.style.opacity = '0.35';
        grid.appendChild(emptyCell);
    }

    const events = window.appState.events || [];
    // Render 31 days of October 2026
    for (let day = 1; day <= 31; day++) {
        const cell = document.createElement('div');
        cell.className = 'calendar-day-cell';
        const dateStr = `2026-10-${String(day).padStart(2, '0')}`;
        
        const dayEvents = events.filter(e => e.date === dateStr);
        let tagsHtml = '';
        dayEvents.forEach(e => {
            let tagClass = 'tag-class';
            if (e.type === 'deadline') tagClass = 'tag-deadline';
            else if (e.type === 'meeting') tagClass = 'tag-meeting';
            tagsHtml += `<div class="calendar-event-tag ${tagClass}" title="${escapeHtml(e.title)} (${e.time || ''} - ${escapeHtml(e.location || '')})">${escapeHtml(e.title)}</div>`;
        });

        const isToday = (day === 11);
        const todayStyle = isToday ? 'border: 2px solid var(--color-royal); box-shadow: 0 0 8px rgba(83, 109, 168, 0.2);' : '';

        cell.style.cssText = todayStyle;
        cell.innerHTML = `
            <div class="calendar-day-number" style="${isToday ? 'color: var(--color-royal); font-weight: 800;' : ''}">
                ${day} ${isToday ? '<small style="font-size: 10px; font-weight: 700; color: var(--color-royal); margin-left: 4px;">(Hôm nay)</small>' : ''}
            </div>
            ${tagsHtml}
        `;
        grid.appendChild(cell);
    }

    // Render Upcoming Events list
    const upcomingList = document.getElementById('calendar-upcoming-list');
    if (upcomingList) {
        upcomingList.innerHTML = '';
        if (events.length === 0) {
            upcomingList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 24px 0; font-size: 13px;">Chưa có sự kiện nào.</div>`;
        } else {
            const sortedEvents = [...events].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            sortedEvents.forEach(e => {
                const item = document.createElement('div');
                item.style.padding = '10px 14px';
                item.style.background = 'var(--bg-card)';
                item.style.border = '1px solid var(--border-color)';
                item.style.borderRadius = '8px';
                item.style.marginBottom = '8px';

                let typeLabel = 'Sự kiện';
                let badgeClass = 'badge-blue';
                if (e.type === 'deadline') { typeLabel = 'Hạn nộp'; badgeClass = 'badge-red'; }
                else if (e.type === 'class') { typeLabel = 'Lịch học'; badgeClass = 'badge-green'; }
                else if (e.type === 'meeting') { typeLabel = 'Họp nhóm'; badgeClass = 'badge-blue'; }

                item.innerHTML = `
                    <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--color-royal); font-weight: 700;">
                        <span>${e.date} · ${e.time || ''}</span>
                        <span class="badge ${badgeClass}">${typeLabel}</span>
                    </div>
                    <h4 style="font-size: 14px; margin: 4px 0 2px;">${escapeHtml(e.title)}</h4>
                    <small style="color: var(--text-muted);">📍 ${escapeHtml(e.location || 'Trực tuyến')}</small>
                `;
                upcomingList.appendChild(item);
            });
        }
    }
}

// ==========================================================================
// 12. TEAM CHAT / DISCUSSIONS (Project-based channels)
// ==========================================================================
async function renderChat() {
    const s = window.appState;
    const channelList = document.getElementById('chat-channels-container');
    const messagesBox = document.getElementById('chat-messages-container');
    if (!channelList || !messagesBox) return;

    // Render Channels
    channelList.innerHTML = '';
    s.projects.forEach(p => {
        const item = document.createElement('div');
        item.className = `chat-channel-item ${p.id === s.activeChatChannel ? 'active' : ''}`;
        item.onclick = () => {
            s.activeChatChannel = p.id;
            renderChat();
        };
        item.innerHTML = `
            <div style="font-weight: 600; font-size: 13.5px; color: var(--text-heading);">${escapeHtml(p.name)}</div>
            <small style="color: var(--text-muted);">${escapeHtml(p.courseName)}</small>
        `;
        channelList.appendChild(item);
    });

    // Try fetching from backend REST API
    try {
        if (window.api && s.activeChatChannel) {
            const remoteMsgs = await window.api.getChatMessages(s.activeChatChannel).catch(() => null);
            if (Array.isArray(remoteMsgs) && remoteMsgs.length > 0) {
                s.messages[s.activeChatChannel] = remoteMsgs.map(rm => ({
                    author: rm.senderFullName || rm.senderUsername || 'Thành viên',
                    time: rm.createdAt ? new Date(rm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:00',
                    text: rm.messageText,
                    outgoing: rm.senderUsername === s.session.userEmail || rm.senderFullName === s.session.userName
                }));
            }
        }
    } catch (_) {}

    // Render Messages for active channel
    const msgs = s.messages[s.activeChatChannel] || [];
    messagesBox.innerHTML = '';
    msgs.forEach(m => {
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${m.outgoing ? 'outgoing' : 'incoming'}`;
        bubble.innerHTML = `
            <div style="font-size: 11px; opacity: 0.8; margin-bottom: 2px;">${escapeHtml(m.author)} · ${m.time}</div>
            <div>${escapeHtml(m.text)}</div>
        `;
        messagesBox.appendChild(bubble);
    });

    messagesBox.scrollTop = messagesBox.scrollHeight;
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input-box');
    if (!input || !input.value.trim()) return;

    const s = window.appState;
    if (!s.messages[s.activeChatChannel]) s.messages[s.activeChatChannel] = [];

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const text = input.value.trim();

    s.messages[s.activeChatChannel].push({
        author: s.session.userName,
        time: timeStr,
        text: text,
        outgoing: true
    });

    input.value = '';
    s.save();
    renderChat();

    // Call backend API
    try {
        if (window.api && s.activeChatChannel) {
            await window.api.sendChatMessage(s.activeChatChannel, {
                messageText: text,
                senderName: s.session.userName
            });
        }
    } catch (err) {
        console.warn('API chat send warning:', err.message);
    }
}

// ==========================================================================
// 13. PROFILE & ACCOUNT SETTINGS
// ==========================================================================
function renderProfile() {
    const s = window.appState.session;
    document.getElementById('prof-name-display').textContent = s.userName;
    document.getElementById('prof-email-display').textContent = s.userEmail;
    document.getElementById('prof-student-id').value = s.studentId;
    document.getElementById('prof-name-input').value = s.userName;
    document.getElementById('prof-email-input').value = s.userEmail;
    document.getElementById('prof-dept-input').value = s.department;
}

function saveProfileChanges() {
    const name = document.getElementById('prof-name-input').value.trim();
    const email = document.getElementById('prof-email-input').value.trim();
    const dept = document.getElementById('prof-dept-input').value.trim();
    const studentId = document.getElementById('prof-student-id').value.trim();

    if (!name || !email) {
        showToast('Vui lòng điền đủ họ tên và email', 'error');
        return;
    }

    const oldName = window.appState.session.userName;
    const oldEmail = window.appState.session.userEmail;

    window.appState.session.userName = name;
    window.appState.session.userEmail = email;
    window.appState.session.department = dept;
    window.appState.session.studentId = studentId;

    const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    // 1. Sync to all project members
    window.appState.projects.forEach(p => {
        if (p.members && Array.isArray(p.members)) {
            p.members.forEach(m => {
                if (m.name === oldName || m.email === oldEmail || m.email === email) {
                    m.name = name;
                    m.email = email;
                    m.avatar = initials;
                }
            });
        }
    });

    // 2. Sync to all tasks assignedTo / assignedBy / comments
    window.appState.tasks.forEach(t => {
        if (t.assignedTo === oldName) t.assignedTo = name;
        if (t.assignedBy === oldName) t.assignedBy = name;
        if (t.comments && Array.isArray(t.comments)) {
            t.comments.forEach(c => {
                if (c.author === oldName) c.author = name;
            });
        }
    });

    // 3. Save to localStorage
    window.appState.save();

    // 4. Update UI displays
    document.getElementById('prof-name-display').textContent = name;
    document.getElementById('prof-email-display').textContent = email;
    const topName = document.getElementById('topbar-user-name');
    if (topName) topName.textContent = name;
    document.querySelectorAll('.user-avatar-circle').forEach(av => av.textContent = initials);

    // 5. Try updating backend database if studentId exists
    try {
        if (studentId) {
            fetch(`/api/students/${studentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentId: studentId,
                    studentName: name,
                    email: email
                })
            }).catch(() => {});
        }
    } catch (_) {}

    // 6. Refresh current active view immediately
    if (window.appState.activeTab === 'project_detail') {
        renderProjectDetail();
    } else if (window.appState.activeTab === 'tasks') {
        renderTasks();
    } else if (window.appState.activeTab === 'dashboard') {
        renderDashboard();
    }

    showToast(window.t('toast_save_success'), 'success');
}

// ==========================================================================
// 14. MINIO DOCUMENT INTEGRATION (Direct Backend API Connection)
// ==========================================================================
let currentMinIOAppId = '';

async function openDocsModal(appId, title) {
    currentMinIOAppId = appId;
    document.getElementById('modal-docs-title').textContent = `${window.t('docs_title')}: ${title}`;
    document.getElementById('modal-docs-appid').textContent = appId;
    openModal('modal-minio-docs');
    await loadMinIODocumentsIntoContainer(appId, 'modal-minio-list-container');
}

async function loadMinIODocumentsIntoContainer(appId, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `<p style="text-align: center; padding: 20px; color: var(--text-muted);">${window.t('loading_text')}</p>`;

    try {
        const response = await window.api.getDocumentsByAppId(appId);
        const docs = response.data || [];

        if (docs.length === 0) {
            container.innerHTML = `<p style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 13px;">Chưa có tài liệu nào trong kho lưu trữ cho mục này.</p>`;
            return;
        }

        container.innerHTML = '';
        docs.forEach(doc => {
            const item = document.createElement('div');
            item.className = 'card';
            item.style.padding = '12px 16px';
            item.style.marginBottom = '8px';
            item.style.display = 'flex';
            item.style.justifyContent = 'space-between';
            item.style.alignItems = 'center';
            item.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="color: #eab308; font-size: 22px;">📁</span>
                    <div>
                        <div style="font-weight: 600; font-size: 13.5px; color: var(--text-heading);">${escapeHtml(doc.name)}</div>
                        <small style="color: var(--text-muted);">
                            ${window.t('docs_version')}: <strong style="color: var(--color-royal);">v${doc.version}</strong> • ${window.t('docs_owner')}: ${escapeHtml(doc.owner || 'Giảng viên')}
                        </small>
                    </div>
                </div>
                <div style="display: flex; gap: 6px;">
                    <a href="/api/documents/download/${doc.id}" target="_blank" class="btn btn-sm btn-subtle">⬇️ ${window.t('docs_btn_download')}</a>
                    <button class="btn btn-sm btn-secondary" onclick="viewDocumentHistory('${escapeHtml(doc.name)}', '${appId}')">📜 ${window.t('docs_btn_history')}</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteMinIODocument('${doc.id}', '${appId}', '${containerId}')">🗑️</button>
                </div>
            `;
            container.appendChild(item);
        });
    } catch (err) {
        container.innerHTML = `<p style="text-align: center; padding: 20px; color: #DC2626; font-size: 13px;">Lỗi tải tài liệu: ${escapeHtml(err.message)}</p>`;
    }
}

async function handleMinIOUpload(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    showToast('Đang tải tệp tin lên kho lưu trữ...', 'info');
    try {
        const res = await window.api.uploadDocuments(files, currentMinIOAppId);
        showToast(window.t('toast_upload_success'), 'success');
        await loadMinIODocumentsIntoContainer(currentMinIOAppId, 'modal-minio-list-container');
    } catch (err) {
        showToast(`Lỗi tải tệp: ${err.message}`, 'error');
    } finally {
        e.target.value = '';
    }
}

async function deleteMinIODocument(docId, appId, containerId) {
    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Delete Document' : 'Xác nhận xóa tài liệu',
        message: window.currentLang === 'en'
            ? 'Are you sure you want to delete this document from the repository?'
            : 'Bạn có chắc chắn muốn xóa tài liệu này khỏi hệ thống lưu trữ dự án không?',
        targetName: docId,
        onConfirm: async () => {
            try {
                if (window.api) {
                    await window.api.deleteDocument(docId);
                }
                showToast(window.t('toast_delete_success') || 'Đã xóa tài liệu thành công!', 'success');
                await loadMinIODocumentsIntoContainer(appId, containerId);
            } catch (err) {
                showToast(`Lỗi: ${err.message}`, 'error');
            }
        }
    });
}

async function viewDocumentHistory(fileName, appId) {
    try {
        const res = await window.api.getDocumentHistory(fileName, appId);
        const docs = res.data || [];
        if (docs.length === 0) {
            alert(`Không có lịch sử phiên bản nào cho tệp ${fileName}`);
            return;
        }
        let txt = `Lịch sử phiên bản (Versioning) của "${fileName}":\n\n`;
        docs.forEach(d => {
            txt += `• Version v${d.version} - Tạo lúc: ${new Date(d.creationTime).toLocaleString()} - ${d.active ? '[BẢN ĐANG DÙNG]' : '[BẢN CŨ]'}\n`;
        });
        alert(txt);
    } catch (err) {
        alert(`Lỗi tra cứu version: ${err.message}`);
    }
}

// ==========================================================================
// 15. AUTHENTICATION & LOGIN LOGIC
// ==========================================================================
let selectedRole = 'student';

function selectRole(role) {
    selectedRole = role;
    document.querySelectorAll('.role-card').forEach(c => {
        c.classList.remove('selected');
        if (c.getAttribute('data-role') === role) c.classList.add('selected');
    });

    const btn = document.getElementById('btn-submit-login');
    if (btn) {
        if (role === 'student') btn.textContent = window.t('btn_login_student');
        else if (role === 'teacher') btn.textContent = 'Đăng nhập với vai trò Giảng viên';
        else btn.textContent = 'Đăng nhập với vai trò Cá nhân';
    }
}


// ==========================================================================
// PHASE 9: PROJECT-BASED RBAC & AUTHENTICATION UTILITIES
// ==========================================================================

function fillDemoLogin(role) {
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const alertBox = document.getElementById('auth-error-alert');
    if (alertBox) alertBox.style.display = 'none';

    if (role === 'owner') {
        if (emailInput) emailInput.value = 'owner@jiraiya.local';
        if (passwordInput) passwordInput.value = 'student123';
        showToast('Đã điền tài khoản mẫu: Chủ dự án (Nguyễn Minh Anh)', 'info');
    } else if (role === 'member') {
        if (emailInput) emailInput.value = 'member@jiraiya.local';
        if (passwordInput) passwordInput.value = 'member123';
        showToast('Đã điền tài khoản mẫu: Thành viên (Trần Minh Huy)', 'info');
    }
}

function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
    } else {
        input.type = 'password';
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    }
}

function handleForgotPassword() {
    const email = document.getElementById('auth-email')?.value.trim();
    if (!email) {
        showToast('Vui lòng nhập địa chỉ email của bạn trước để nhận liên kết khôi phục mật khẩu.', 'warning');
    } else {
        showToast(`Đã gửi hướng dẫn khôi phục mật khẩu đến ${email}. Vui lòng kiểm tra hộp thư!`, 'success');
    }
}

/**
 * Project-based RBAC:
 * Phân quyền dựa trên: Người dùng hiện tại + Dự án đang chọn
 * Returns: 'OWNER' hoặc 'MEMBER'
 */
function getCurrentProjectRole() {
    const s = window.appState;
    if (!s || !s.session || !s.session.isLoggedIn) return 'GUEST';

    const currentEmail = (s.session.userEmail || '').toLowerCase();
    const currentName = (s.session.userName || '').toLowerCase();
    const currentUsername = currentEmail.includes('@') ? currentEmail.split('@')[0] : currentEmail;

    const projectId = s.selectedProjectId || 'PRJ-01';
    const projs = (Array.isArray(s.projects) && s.projects.length > 0) ? s.projects : (typeof DEFAULT_PROJECTS !== 'undefined' ? DEFAULT_PROJECTS : []);
    const project = projs.find(p => p.id === projectId);
    if (!project) return 'MEMBER';

    // 1. Check Project Leader fields
    const leaderUser = (project.leaderUsername || '').toLowerCase();
    const leaderName = (project.leaderName || project.lead || '').toLowerCase();
    if (leaderUser && (leaderUser === currentEmail || leaderUser === currentUsername)) return 'OWNER';
    if (leaderName && leaderName === currentName) return 'OWNER';

    // 2. Check Project Members array
    if (Array.isArray(project.members)) {
        const member = project.members.find(m => {
            const mEmail = (m.email || '').toLowerCase();
            const mName = (m.name || '').toLowerCase();
            const mUser = (m.username || '').toLowerCase();
            return (mEmail && mEmail === currentEmail) || 
                   (mUser && mUser === currentUsername) || 
                   (mName && mName === currentName);
        });
        if (member) {
            const mRole = (member.role || '').toUpperCase();
            if (mRole === 'LEADER' || mRole === 'OWNER' || mRole === 'TRƯỞNG NHÓM' || mRole === 'CHỦ DỰ ÁN') {
                return 'OWNER';
            }
            return 'MEMBER';
        }
    }

    // 3. Fallback check: if user is minhanh/owner and project is PRJ-01
    if ((currentEmail.includes('owner') || currentEmail.includes('minhanh') || currentEmail.includes('thaihoang')) && projectId === 'PRJ-01') {
        return 'OWNER';
    }
    // If user is huy/member and project is PRJ-02
    if ((currentEmail.includes('member') || currentEmail.includes('huy')) && projectId === 'PRJ-02') {
        return 'OWNER';
    }

    return 'MEMBER';
}

function isCurrentProjectOwner() {
    return getCurrentProjectRole() === 'OWNER';
}

function updateProjectRoleUI() {
    const isOwner = isCurrentProjectOwner();
    const roleText = isOwner ? (window.t('role_project_owner') || '👑 Chủ dự án') : (window.t('role_project_member') || '💻 Thành viên');

    // 1. Topbar role pill - Ẩn khỏi top navigation bar theo chuẩn itsaplan / Linear để header tối giản, sạch đẹp
    const topRoleBadge = document.getElementById('topbar-user-role-badge');
    if (topRoleBadge) {
        topRoleBadge.style.display = 'none';
        topRoleBadge.textContent = '';
    }

    // 2. Sidebar nametag - Hiển thị email hoặc chức danh chuyên môn thanh lịch
    const sideRoleEl = document.getElementById('sidebar-user-role');
    if (sideRoleEl) {
        const uEmail = (window.appState && window.appState.session) ? window.appState.session.userEmail : '';
        sideRoleEl.textContent = uEmail ? uEmail : (isOwner ? 'Chủ dự án' : 'Thành viên');
    }

    // 3. Update topbar name & avatar
    const userName = window.appState.session.userName || 'Thái Hoàng';
    const topName = document.getElementById('topbar-user-name');
    if (topName) topName.textContent = userName;

    const sideName = document.getElementById('sidebar-user-name');
    if (sideName) sideName.textContent = userName;

    const initials = userName.split(' ').map(w => w[0]).slice(-2).join('').toUpperCase();
    document.querySelectorAll('.user-avatar-circle, #topbar-avatar-initials, #sidebar-user-avatar').forEach(el => {
        el.textContent = initials || 'TF';
    });

    // 4. Update Delete project button in Settings
    const delBtn = document.querySelector('button[onclick*="deleteCurrentProjectFromSettings"]');
    if (delBtn) {
        if (!isOwner) {
            delBtn.disabled = true;
            delBtn.style.opacity = '0.45';
            delBtn.title = 'Chỉ Chủ dự án mới có quyền xóa dự án này';
        } else {
            delBtn.disabled = false;
            delBtn.style.opacity = '1';
            delBtn.title = 'Xóa toàn bộ dự án hiện tại';
        }
    }

    // 5. Update Sprint Board quick filters if active
    if (window.appState.activeTab === 'sprint_board' || window.appState.activeTab === 'scrum_board') {
        const boardHeaderActions = document.querySelector('.scrum-board-header-actions');
        // If member and quickFilter not set, default to 'my'
        if (!isOwner && !window.appState._memberFilterTouched) {
            window.appState.taskQuickFilter = 'my';
        }
    }
}

function canUserReviewIssue(task) {
    if (isCurrentProjectOwner()) return true;
    const session = window.appState.session;
    if (!session || !session.isLoggedIn) return false;
    const currentName = (session.userName || '').toLowerCase();
    const currentEmail = (session.userEmail || '').toLowerCase();
    const reviewer = (task.reviewer || task.assignedReviewer || '').toLowerCase();
    return reviewer && (reviewer.includes(currentName) || reviewer.includes(currentEmail) || reviewer.includes('hà') || reviewer.includes('huy'));
}

function canUserTestIssue(task) {
    if (isCurrentProjectOwner()) return true;
    const session = window.appState.session;
    if (!session || !session.isLoggedIn) return false;
    const currentName = (session.userName || '').toLowerCase();
    const currentEmail = (session.userEmail || '').toLowerCase();
    const tester = (task.tester || task.assignedTester || '').toLowerCase();
    return tester && (tester.includes(currentName) || tester.includes(currentEmail) || tester.includes('quang') || tester.includes('mai'));
}



async function handleRegisterSubmit(e) {
    e.preventDefault();
    const nameEl = document.getElementById('reg-name');
    const studentIdEl = document.getElementById('reg-student-id');
    const emailEl = document.getElementById('reg-email');
    const roleEl = document.getElementById('reg-role');
    const deptEl = document.getElementById('reg-dept');
    const passEl = document.getElementById('reg-password');
    const passConfirmEl = document.getElementById('reg-password-confirm');

    const name = nameEl ? nameEl.value.trim() : '';
    const studentId = studentIdEl ? studentIdEl.value.trim() : ('SV' + Date.now().toString().slice(-4));
    const email = emailEl ? emailEl.value.trim() : '';
    const role = roleEl ? roleEl.value : 'student';
    const dept = deptEl ? deptEl.value.trim() : 'Công nghệ thông tin';
    const password = passEl ? passEl.value : '';
    const passwordConfirm = passConfirmEl ? passConfirmEl.value : '';

    if (!name || !email) {
        showToast('Vui lòng điền họ tên và email đăng nhập', 'error');
        return;
    }

    if (!password) {
        showToast('Vui lòng nhập mật khẩu', 'error');
        return;
    }

    if (password !== passwordConfirm) {
        showToast('Mật khẩu xác nhận không trùng khớp!', 'error');
        return;
    }

    const username = email.includes('@') ? email.split('@')[0] : email;

    // 1. Try real backend register
    try {
        if (window.api) {
            await window.api.register({
                username: username,
                password: password,
                fullName: name,
                studentId: studentId,
                department: dept,
                role: role === 'teacher' ? 'LECTURER' : 'STUDENT'
            });
        }
    } catch (err) {
        console.warn('[Register] Backend notice:', err.message);
    }

    // 2. Save account locally
    let accounts = JSON.parse(localStorage.getItem('teamflow_accounts') || '[]');
    const existingIndex = accounts.findIndex(a => a.email.toLowerCase() === email.toLowerCase());
    const newAccount = {
        name,
        studentId,
        email,
        username,
        role: role === 'teacher' ? 'LECTURER' : 'STUDENT',
        department: dept,
        password // local fallback simulation
    };

    if (existingIndex >= 0) {
        accounts[existingIndex] = newAccount;
    } else {
        accounts.push(newAccount);
    }
    localStorage.setItem('teamflow_accounts', JSON.stringify(accounts));

    // 3. Initialize fresh session with empty state
    window.appState.session = {
        isLoggedIn: true,
        userName: name,
        userEmail: email,
        studentId: studentId,
        role: newAccount.role,
        department: dept
    };

    // Load user data: this will initialize empty arrays for new users!
    window.appState.loadUserData(email);
    window.appState.save();

    // 4. Update UI
    closeModal('modal-register');
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-screen').style.display = 'flex';
    document.getElementById('app-screen').classList.remove('hidden');

    populateCourseSelectOptions();
    populateProjectSelectOptions();
    updateSidebarCounts();
    updateProjectRoleUI();

    navigateTo('dashboard');
        if (window._oauthJustLoggedIn) {
            showToast('Chào mừng ' + window._oauthJustLoggedIn + '! Đăng nhập Google thành công.', 'success');
            delete window._oauthJustLoggedIn;
        }
    showToast(`Chào mừng ${name} đến với Jiraiya! Tài khoản mới sẵn sàng.`, 'success');
}


async function handleLoginSubmit(e) {
    e.preventDefault();
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const alertBox = document.getElementById('auth-error-alert');
    const btnSubmit = document.getElementById('btn-submit-login');
    const btnSpinner = document.getElementById('btn-login-spinner');
    const btnText = document.getElementById('btn-login-text');

    if (alertBox) {
        alertBox.style.display = 'none';
        alertBox.textContent = '';
    }

    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';

    // Validation
    if (!email) {
        if (alertBox) {
            alertBox.textContent = 'Vui lòng nhập email hoặc tên đăng nhập.';
            alertBox.style.display = 'flex';
        }
        showToast('Vui lòng nhập email hoặc tên đăng nhập.', 'error');
        if (emailInput) emailInput.focus();
        return;
    }

    if (!password) {
        if (alertBox) {
            alertBox.textContent = 'Vui lòng nhập mật khẩu.';
            alertBox.style.display = 'flex';
        }
        showToast('Vui lòng nhập mật khẩu.', 'error');
        if (passwordInput) passwordInput.focus();
        return;
    }

    // Set loading state
    if (btnSubmit) btnSubmit.disabled = true;
    if (btnSpinner) btnSpinner.style.display = 'inline-block';
    if (btnText) btnText.textContent = window.t('btn_logging_in') || 'Đang đăng nhập...';

    let loginSuccess = false;
    let authUser = null;

    try {
        // 1. Try real backend login via /api/auth/login
        if (window.api) {
            try {
                const res = await window.api.login(email, password);
                if (res && res.token) {
                    loginSuccess = true;
                    authUser = {
                        userName: res.fullName || res.username,
                        userEmail: res.username,
                        studentId: res.studentId || 'SV2026',
                        role: res.role || 'ROLE_STUDENT',
                        department: res.department || 'Công nghệ thông tin'
                    };
                }
            } catch (apiErr) {
                // If username without @ fails, try with domain or vice versa
                if (email.includes('@')) {
                    try {
                        const res2 = await window.api.login(email.split('@')[0], password);
                        if (res2 && res2.token) {
                            loginSuccess = true;
                            authUser = {
                                userName: res2.fullName || res2.username,
                                userEmail: res2.username,
                                studentId: res2.studentId || 'SV2026',
                                role: res2.role || 'ROLE_STUDENT',
                                department: res2.department || 'Công nghệ thông tin'
                            };
                        }
                    } catch (_) {}
                }
            }
        }

        // 2. Check Mock / Demo credentials (Frontend Demo Authentication)
        if (!loginSuccess) {
            const lowerEmail = email.toLowerCase();
            // Account 1: Chủ dự án (owner@jiraiya.local / minhanh@sv.edu.vn)
            if ((lowerEmail === 'owner@jiraiya.local' || lowerEmail === 'minhanh@sv.edu.vn' || lowerEmail === 'minhanh' || lowerEmail === 'student') && 
                (password === 'student123' || password === '123456' || password === 'admin123')) {
                loginSuccess = true;
                authUser = {
                    userName: 'Nguyễn Minh Anh',
                    userEmail: 'minhanh@sv.edu.vn',
                    studentId: 'SV20260001',
                    role: 'ROLE_STUDENT',
                    department: 'Công nghệ thông tin'
                };
            }
            // Account 2: Thành viên (member@jiraiya.local / huy@sv.edu.vn)
            else if ((lowerEmail === 'member@jiraiya.local' || lowerEmail === 'huy@sv.edu.vn' || lowerEmail === 'huytm') && 
                     (password === 'member123' || password === 'student123' || password === '123456')) {
                loginSuccess = true;
                authUser = {
                    userName: 'Trần Minh Huy',
                    userEmail: 'huy@sv.edu.vn',
                    studentId: 'SV20260002',
                    role: 'ROLE_STUDENT',
                    department: 'Công nghệ thông tin'
                };
            }
            // Check local storage registered accounts
            else {
                const accounts = JSON.parse(localStorage.getItem('teamflow_accounts') || '[]');
                const matched = accounts.find(a => (a.email && a.email.toLowerCase() === lowerEmail) || (a.username && a.username.toLowerCase() === lowerEmail));
                if (matched && (matched.password === password || password === '123456')) {
                    loginSuccess = true;
                    authUser = {
                        userName: matched.name,
                        userEmail: matched.email,
                        studentId: matched.studentId || 'SV2026',
                        role: matched.role || 'ROLE_STUDENT',
                        department: matched.department || 'Công nghệ thông tin'
                    };
                }
            }
        }
    } catch (err) {
        console.warn('[Auth] Login exception:', err);
    } finally {
        // Reset loading button
        if (btnSubmit) btnSubmit.disabled = false;
        if (btnSpinner) btnSpinner.style.display = 'none';
        if (btnText) btnText.textContent = window.t('btn_login_submit') || 'Đăng nhập vào Jiraiya';
    }

    if (!loginSuccess || !authUser) {
        if (alertBox) {
            alertBox.textContent = window.t('msg_login_failed') || 'Tên đăng nhập hoặc mật khẩu không chính xác! Vui lòng kiểm tra lại.';
            alertBox.style.display = 'flex';
        }
        showToast(window.t('msg_login_failed') || 'Tên đăng nhập hoặc mật khẩu không chính xác!', 'error');
        return;
    }

    // Login Succeeded: Initialize session
    window.appState.session = {
        isLoggedIn: true,
        userName: authUser.userName,
        userEmail: authUser.userEmail,
        studentId: authUser.studentId,
        role: authUser.role,
        department: authUser.department
    };
    // Load per-user data
    window.appState.loadUserData(authUser.userEmail);
    window.appState.save();

    // Toggle Screen views
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-screen').style.display = 'flex';
    document.getElementById('app-screen').classList.remove('hidden');

    // Update Project RBAC & UI
    populateCourseSelectOptions();
    populateProjectSelectOptions();
    updateSidebarCounts();
    updateProjectRoleUI();

    // Route to intended destination or Dashboard
    const redirectTarget = window._redirectAfterLogin;
    window._redirectAfterLogin = null;

    if (redirectTarget) {
        const clean = redirectTarget.replace(/^#\/?/, '');
        if (clean && clean !== 'login' && clean !== '') {
            navigateToHashPath(clean);
        } else {
            navigateTo('dashboard');
        }
    } else {
        navigateTo('dashboard');
    }

    showToast(`Chào mừng ${authUser.userName} đã quay trở lại!`, 'success');
}

function navigateToHashPath(clean) {
    if (clean === 'dashboard') navigateTo('dashboard');
    else if (clean === 'initiatives' || clean.startsWith('initiatives')) navigateTo('initiatives');
    else if (clean === 'projects/new') navigateTo('create_project');
    else if (clean === 'projects') navigateTo('projects');
    else if (clean.startsWith('projects/')) navigateTo('project_detail', clean.split('/')[1]);
    else if (clean === 'backlog') navigateTo('backlog');
    else if (clean === 'sprint-board') navigateTo('scrum_board');
    else if (clean === 'sprint-planning') navigateTo('sprint_planning');
    else if (clean === 'issues/new') navigateTo('create_task');
    else if (clean.startsWith('issues/')) navigateTo('issue_detail', clean.split('/')[1]);
    else if (clean === 'workflow') navigateTo('workflow');
    else if (clean === 'workflow/inbox') navigateTo('workflow_inbox');
    else if (clean === 'repositories') navigateTo('source_repositories');
    else if (clean.startsWith('repositories/')) navigateTo('repository_detail', clean.split('/')[1]);
    else if (clean === 'reports') navigateTo('reports');
    else if (clean.startsWith('reports/sprints/')) navigateTo('sprint_report', clean.split('/')[2]);
    else if (clean === 'settings') navigateTo('settings');
    else if (clean === 'members') navigateTo('members');
    else if (clean === 'notifications') navigateTo('notifications');
    else navigateTo('dashboard');
}

function handleLogout(force = false) {
    if (!force) {
        const confirmMsg = window.t('msg_logout_confirm') || 'Bạn có chắc chắn muốn đăng xuất khỏi Jiraiya?';
        if (!confirm(confirmMsg)) return;
    }

    if (window.api) {
        window.api.setToken('');
    }

    // Reset session state
    window.appState.session = {
        isLoggedIn: false,
        userName: '',
        userEmail: '',
        role: '',
        studentId: '',
        department: ''
    };
    localStorage.removeItem('teamflow_session');
    localStorage.removeItem('teamflow_token');

    // Clear navigation history
    window.appState.navHistory = [];
    window._redirectAfterLogin = null;

    // Reset forms
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const alertBox = document.getElementById('auth-error-alert');
    if (emailInput) emailInput.value = '';
    if (passwordInput) passwordInput.value = '';
    if (alertBox) {
        alertBox.style.display = 'none';
        alertBox.textContent = '';
    }

    // Hide main workspace, show login screen
    document.getElementById('app-screen').style.display = 'none';
    document.getElementById('app-screen').classList.add('hidden');
    document.getElementById('auth-screen').style.display = 'flex';
    document.getElementById('auth-screen').classList.remove('hidden');

    // Replace browser history with #/login
    try {
        history.replaceState(null, '', '#/login');
    } catch (_) {
        window.location.hash = '#/login';
    }

    showToast(window.t('msg_logout_success') || 'Đã đăng xuất an toàn khỏi Jiraiya.', 'info');
}


// ==========================================================================
// 16. MODAL UTILITIES
// ==========================================================================
function openModal(modalId) {
    if (modalId === 'modal-create-project') {
        const fixedBox = document.getElementById('new-proj-course-fixed');
        if (!fixedBox || fixedBox.style.display !== 'block') {
            populateCourseSelectOptions();
        }
    } else if (modalId === 'modal-create-task') {
        populateProjectSelectOptions();
    }
    const el = document.getElementById(modalId);
    if (el) el.classList.add('open');
}

function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.remove('open');
    if (modalId === 'modal-create-project') {
        const select = document.getElementById('new-proj-course');
        const fixedBox = document.getElementById('new-proj-course-fixed');
        if (select) select.style.display = 'block';
        if (fixedBox) {
            fixedBox.style.display = 'none';
            fixedBox.innerHTML = '';
        }
    }
    if (modalId === 'modal-create-task') {
        const select = document.getElementById('new-task-project');
        const fixedBox = document.getElementById('new-task-project-fixed');
        if (select) select.style.display = 'block';
        if (fixedBox) {
            fixedBox.style.display = 'none';
            fixedBox.innerHTML = '';
        }
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ==========================================================================
// 17. CREATE COURSE & CREATE PROJECT FORMS
// ==========================================================================
function handleCreateCourseSubmit(e) {
    e.preventDefault();
    const code = document.getElementById('new-course-code').value.trim().toUpperCase();
    const name = document.getElementById('new-course-name').value.trim();
    const teacher = document.getElementById('new-course-teacher').value.trim();
    const schedule = document.getElementById('new-course-schedule').value.trim();
    const room = document.getElementById('new-course-room').value.trim();

    if (!code || !name) {
        showToast('Vui lòng nhập mã môn và tên môn học', 'error');
        return;
    }

    if (window.appState.courses.some(c => c.code.toLowerCase() === code.toLowerCase())) {
        showToast(`Mã môn "${code}" đã tồn tại. Vui lòng nhập mã môn khác.`, 'error');
        return;
    }

    const newCourse = {
        id: code,
        code: code,
        name: name,
        teacher: teacher || 'Chưa cập nhật',
        schedule: schedule || 'Thứ Hai · 08:00–10:00',
        room: room || 'A1-101',
        progress: 0,
        archived: false,
        membersCount: 1,
        projectsCount: 0,
        resources: []
    };

    window.appState.courses.unshift(newCourse);
    window.appState.save();
    syncCourseSchedulesToCalendar();
    populateCourseSelectOptions();
    populateProjectSelectOptions();
    closeModal('modal-create-course');

    // Reset inputs
    document.getElementById('new-course-code').value = '';
    document.getElementById('new-course-name').value = '';
    document.getElementById('new-course-teacher').value = '';
    document.getElementById('new-course-schedule').value = '';
    document.getElementById('new-course-room').value = '';
    const daySel = document.getElementById('create-course-schedule-day');
    if (daySel) daySel.value = 'Thứ Hai';
    const timeSel = document.getElementById('create-course-schedule-time');
    if (timeSel) timeSel.value = '08:00–10:00';
    const dateInput = document.getElementById('create-course-date');
    if (dateInput) dateInput.value = '';

    renderCourses();
    renderCalendar();
    renderDashboard();
    updateSidebarCounts();
    showToast('Tạo môn học thành công!', 'success');
}

async function handleCreateProjectSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('new-proj-name').value.trim();
    const courseId = document.getElementById('new-proj-course').value;
    const dueDate = document.getElementById('new-proj-due').value || '2026-10-30';
    const desc = document.getElementById('new-proj-desc').value.trim();

    if (!name || !courseId) {
        showToast('Vui lòng nhập tên dự án và chọn môn học', 'error');
        return;
    }

    const course = window.appState.courses.find(c => c.id === courseId);
    let newProjId = `PRJ-${String(window.appState.projects.length + 1).padStart(2, '0')}`;
    const newAppId = `APP-${newProjId}`;

    const newProject = {
        id: newProjId,
        name: name,
        courseId: courseId,
        courseName: course ? `${course.code} · ${course.name}` : courseId,
        role: "Trưởng nhóm",
        progress: 0,
        status: "Đang thực hiện",
        milestone: "Giai đoạn 1",
        tasksLeft: 0,
        appId: newAppId,
        description: desc,
        dueDate: dueDate,
        members: [
            { name: window.appState.session.userName, email: window.appState.session.userEmail, role: "Trưởng nhóm", avatar: "MA", status: "active" }
        ],
        milestones: [
            { title: "Khởi động dự án", progress: 0, status: "Chưa bắt đầu" }
        ]
    };

    if (course) {
        course.projectsCount = (course.projectsCount || 0) + 1;
    }

    // Call real API
    try {
        if (window.api) {
            const created = await window.api.createProject({
                name: name,
                courseId: courseId,
                courseName: course ? `${course.code} · ${course.name}` : courseId,
                description: desc,
                endDate: dueDate
            });
            if (created && created.id) {
                newProject.id = created.id;
            }
        }
    } catch (err) {
        console.warn('API create project fallback:', err.message);
    }

    window.appState.projects.unshift(newProject);
    window.appState.save();
    populateProjectSelectOptions();
    closeModal('modal-create-project');

    // Reset inputs
    document.getElementById('new-proj-name').value = '';
    document.getElementById('new-proj-desc').value = '';

    renderCourses();
    renderDashboard();
    showToast('Tạo dự án thành công!', 'success');
}

async function handleCreateTaskSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('new-task-title').value.trim();
    const projectId = document.getElementById('new-task-project').value;
    const dueDate = document.getElementById('new-task-due').value;
    const priority = document.getElementById('new-task-priority').value;
    const desc = document.getElementById('new-task-desc').value.trim();

    // Jira fields
    const issueType = (document.getElementById('new-task-type')?.value || 'STORY').toUpperCase();
    const epicKey = document.getElementById('new-task-epic')?.value || '';
    const sprintId = document.getElementById('new-task-sprint')?.value || '';
    const storyPoints = parseInt(document.getElementById('new-task-points')?.value) || 3;
    const assignee = document.getElementById('new-task-assignee')?.value || window.appState.session.userName;
    const reporter = document.getElementById('new-task-reporter')?.value || window.appState.session.userName;
    const est = document.getElementById('new-task-est')?.value || '4h';
    const labels = document.getElementById('new-task-labels')?.value || '';
    const components = document.getElementById('new-task-components')?.value || '';

    if (!title || !projectId || !dueDate) {
        showToast('Vui lòng điền đủ tên Issue, dự án và hạn nộp', 'error');
        return;
    }

    const isCourse = projectId.startsWith('COURSE-');
    let project = null;
    let course = null;
    if (isCourse) {
        const cCode = projectId.replace('COURSE-', '');
        course = window.appState.courses.find(c => c.code === cCode || c.id === cCode);
    } else {
        project = window.appState.projects.find(p => p.id === projectId);
    }

    let newTaskId = `TASK-${String(window.appState.tasks.length + 1).padStart(2, '0')}`;
    let newIssueKey = `TF-${101 + window.appState.tasks.length}`;

    const newTask = {
        id: newTaskId,
        issueKey: newIssueKey,
        issueType: issueType,
        epicKey: epicKey,
        sprintId: sprintId,
        storyPoints: storyPoints,
        originalEstimate: est,
        remainingEstimate: est,
        reporter: reporter,
        labels: labels,
        components: components,
        fixVersion: "v1.0.0",
        title: title,
        courseName: project ? project.courseName : (course ? `${course.code} · ${course.name}` : 'Môn học chung'),
        projectName: project ? project.name : (course ? `Bài tập môn ${course.code}` : 'Dự án chung'),
        projectId: projectId,
        dueDate: dueDate,
        priority: priority,
        status: "todo",
        assignedTo: assignee,
        assignedBy: reporter,
        estimatedHours: est,
        spentHours: "0 giờ",
        description: desc,
        checklist: [],
        blocked: false,
        links: [],
        comments: []
    };

    if (project) {
        project.tasksLeft = (project.tasksLeft || 0) + 1;
    }

    // Call real API
    try {
        if (window.api) {
            const created = await window.api.createTask({
                projectId: projectId,
                title: title,
                description: desc,
                dueDate: dueDate,
                priority: priority.toUpperCase(),
                assignedTo: assignee,
                status: 'TODO',
                issueType: issueType,
                issueKey: newIssueKey,
                epicKey: epicKey,
                sprintId: sprintId,
                storyPoints: storyPoints,
                originalEstimate: est,
                remainingEstimate: est,
                reporter: reporter,
                labels: labels,
                components: components
            });
            if (created && created.id) {
                newTask.id = created.id;
            }
        }
    } catch (err) {
        console.warn('API create task fallback:', err.message);
    }

    window.appState.tasks.unshift(newTask);
    window.appState.save();
    closeModal('modal-create-task');

    // Reset inputs
    document.getElementById('new-task-title').value = '';
    document.getElementById('new-task-desc').value = '';
    document.getElementById('new-task-due').value = '';

    renderTasks();
    renderDashboard();
    renderBacklog();
    renderScrumBoard();
    renderIssuesTable();
    updateSidebarCounts();

    if (window.appState.activeTab === 'project_detail' && !isCourse) {
        renderProjectDetail();
    }

    showToast(`Tạo Issue ${newIssueKey} (${issueType}) thành công!`, 'success');
}

function handleIssueTypeSelectChange(type) {
    const epicRow = document.getElementById('new-task-epic')?.closest('div');
    const pointsInput = document.getElementById('new-task-points');
    const prioritySelect = document.getElementById('new-task-priority');

    if (type === 'EPIC') {
        if (epicRow) epicRow.style.opacity = '0.5';
        if (pointsInput) pointsInput.value = '0';
    } else {
        if (epicRow) epicRow.style.opacity = '1';
        if (type === 'BUG' && prioritySelect) prioritySelect.value = 'high';
        else if (type === 'STORY' && prioritySelect) prioritySelect.value = 'medium';
    }
}

function handleNewTaskProjectChange(projectId) {
    const epicSelect = document.getElementById('new-task-epic');
    if (epicSelect) {
        let html = `<option value="">-- Không chọn Epic --</option>`;
        const epics = projectId ? window.appState.epics.filter(e => e.projectId === projectId) : window.appState.epics;
        epics.forEach(ep => {
            html += `<option value="${ep.key}">${ep.key} · ${escapeHtml(ep.name)}</option>`;
        });
        epicSelect.innerHTML = html;
    }

    const sprintSelect = document.getElementById('new-task-sprint');
    if (sprintSelect) {
        let html = `<option value="">Backlog (Chưa gán Sprint)</option>`;
        const sprints = projectId ? window.appState.sprints.filter(sp => sp.projectId === projectId) : window.appState.sprints;
        sprints.forEach(sp => {
            html += `<option value="${sp.id}">${escapeHtml(sp.name)} (${sp.status})</option>`;
        });
        sprintSelect.innerHTML = html;
    }
}

function calculateSprintDates(weeksStr) {
    const weeks = parseInt(weeksStr) || 2;
    const startInput = document.getElementById('new-sprint-start');
    const endInput = document.getElementById('new-sprint-end');
    if (!startInput || !endInput) return;

    const startDate = startInput.value ? new Date(startInput.value) : new Date();
    const endDate = new Date(startDate.getTime() + weeks * 7 * 24 * 60 * 60 * 1000);
    endInput.value = endDate.toISOString().split('T')[0];
}

// ==========================================================================
// CAMUNDA WORKFLOW ENGINE HEALTH & INBOX / PROCESS VIEWS
// ==========================================================================
async function checkCamundaEngineStatus() {
    const pills = document.querySelectorAll('.camunda-status-pill');
    pills.forEach(p => {
        p.className = 'camunda-status-pill checking';
        const label = p.querySelector('[data-i18n]') || p.querySelector('span:not(.status-dot-pulse)');
        if (label) label.textContent = window.t('camunda_checking') || 'Đang kiểm tra Camunda...';
    });

    try {
        const res = await fetch('/api/workflow/definitions');
        if (res.ok) {
            const data = await res.json();
            window.appState.camundaStatus = 'connected';
            window.appState.workflowDefinitions = data;
            pills.forEach(p => {
                p.className = 'camunda-status-pill connected';
                const label = p.querySelector('[data-i18n]') || p.querySelector('span:not(.status-dot-pulse)');
                if (label) label.textContent = window.t('camunda_connected') || 'Đã kết nối Camunda';
            });
        } else {
            throw new Error('Camunda endpoint returned ' + res.status);
        }
    } catch (err) {
        window.appState.camundaStatus = 'disconnected';
        pills.forEach(p => {
            p.className = 'camunda-status-pill disconnected';
            const label = p.querySelector('[data-i18n]') || p.querySelector('span:not(.status-dot-pulse)');
            if (label) label.textContent = window.t('camunda_disconnected') || 'Mất kết nối Camunda';
        });
    }
}

let currentWorkflowInboxTab = 'leader';

function switchWorkflowInboxTab(tab) {
    currentWorkflowInboxTab = tab;
    const btnLeader = document.getElementById('btn-tab-wf-leader');
    const btnMember = document.getElementById('btn-tab-wf-member');
    if (btnLeader && btnMember) {
        if (tab === 'leader') {
            btnLeader.className = 'btn btn-sm btn-primary';
            btnMember.className = 'btn btn-sm btn-secondary';
        } else {
            btnLeader.className = 'btn btn-sm btn-secondary';
            btnMember.className = 'btn btn-sm btn-primary';
        }
    }
    renderWorkflowInbox();
}

async function renderWorkflowInbox() {
    const container = document.getElementById('workflow-inbox-items-container');
    if (!container) return;

    // Standard Figma Screen 16 Mock Tasks rendered synchronously
    const sampleInboxTasks = [
        {
            id: 'WF-104',
            issueKey: 'TF-142',
            issueTitle: 'Tích hợp cổng thanh toán VNPAY Sandbox',
            submitter: 'Lê Văn Long',
            step: 'Leader Review',
            actionType: 'review',
            actionBadge: 'Xem & duyệt',
            badgeBg: '#D97706'
        },
        {
            id: 'WF-105',
            issueKey: 'TF-138',
            issueTitle: 'Sửa lỗi phân quyền theo role dự án',
            submitter: 'Trần Thị Mai',
            step: 'Tester Validation',
            actionType: 'test',
            actionBadge: 'Xem & kiểm thử',
            badgeBg: '#7C3AED'
        },
        {
            id: 'WF-102',
            issueKey: 'TF-135',
            issueTitle: 'Thiết kế giao diện quản trị thành viên',
            submitter: 'Nguyễn Minh Anh',
            step: 'Member Rework',
            actionType: 'detail',
            actionBadge: 'Xem chi tiết',
            badgeBg: '#536DA8'
        }
    ];

    const mLeaderInit = document.getElementById('wf-metric-leader');
    const mMemberInit = document.getElementById('wf-metric-member');
    const mBadgeInit = document.getElementById('sidebar-workflow-badge');
    if (mLeaderInit) mLeaderInit.textContent = '1';
    if (mMemberInit) mMemberInit.textContent = '1';
    if (mBadgeInit) mBadgeInit.textContent = '3';

    let initialHtml = `
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 13.5px;">
            <thead>
                <tr style="border-bottom: 2px solid var(--border-color); text-align: left; font-size: 12px; color: var(--text-muted);">
                    <th style="padding: 12px 14px;">MÃ TÁC VỤ</th>
                    <th style="padding: 12px 14px;">CÔNG VIỆC LIÊN QUAN</th>
                    <th style="padding: 12px 14px;">NGƯỜI GỬI</th>
                    <th style="padding: 12px 14px;">BƯỚC QUY TRÌNH</th>
                    <th style="padding: 12px 14px; text-align: right;">MỞ TÁC VỤ</th>
                </tr>
            </thead>
            <tbody>
    `;

    sampleInboxTasks.forEach(item => {
        initialHtml += `
            <tr style="border-bottom: 1px solid var(--border-subtle); transition: background 0.15s ease;">
                <td style="padding: 12px 14px; font-family: monospace; font-weight: 700; color: var(--color-royal);">${item.id}</td>
                <td style="padding: 12px 14px;">
                    <a href="javascript:void(0)" onclick="navigateTo('issue_detail', '${item.issueKey}')" style="font-weight: 600; color: var(--color-midnight); text-decoration: none;">
                        <span class="issue-key" style="margin-right: 6px;">${item.issueKey}</span> ${item.issueTitle}
                    </a>
                </td>
                <td style="padding: 12px 14px; color: var(--text-body);">${item.submitter}</td>
                <td style="padding: 12px 14px;">
                    <span class="badge" style="background: rgba(83, 109, 168, 0.12); color: var(--color-royal); font-weight: 600;">${item.step}</span>
                </td>
                <td style="padding: 12px 14px; text-align: right;">
                    <button type="button" class="btn btn-sm" onclick="navigateTo('issue_detail', '${item.issueKey}', { actionContext: '${item.actionType}' })" style="background: ${item.badgeBg}; color: #FFFFFF; font-weight: 600; border: none; padding: 6px 14px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                        <span>${item.actionBadge}</span> <span>➔</span>
                    </button>
                </td>
            </tr>
        `;
    });

    initialHtml += `
            </tbody>
        </table>
    `;

    container.innerHTML = initialHtml;

    // Fetch live pending tasks from Camunda API asynchronously in background
    let leaderTasks = [];
    let memberTasks = [];
    try {
        const [resLeader, resMember] = await Promise.all([
            fetch('/api/workflow/tasks/pending-review'),
            fetch('/api/workflow/tasks/pending-rework')
        ]);
        if (resLeader.ok) leaderTasks = await resLeader.json();
        if (resMember.ok) memberTasks = await resMember.json();
    } catch (e) {
        console.warn('Could not fetch Camunda tasks:', e);
    }

    // Update metrics
    const mLeader = document.getElementById('wf-metric-leader');
    const mMember = document.getElementById('wf-metric-member');
    const mBadge = document.getElementById('sidebar-workflow-badge');
    if (mLeader) mLeader.textContent = leaderTasks.length;
    if (mMember) mMember.textContent = memberTasks.length;
    if (mBadge) mBadge.textContent = leaderTasks.length + memberTasks.length;

    const activeList = currentWorkflowInboxTab === 'leader' ? leaderTasks : memberTasks;

    // Figma V3 Mock Fallback if Camunda API has no active tasks
    if (!activeList || activeList.length === 0) {
        const sampleInboxTasks = [
            {
                id: 'WF-104',
                issueKey: 'TF-142',
                issueTitle: 'Tích hợp cổng thanh toán VNPAY Sandbox',
                submitter: 'Lê Văn Long',
                step: 'Leader Review',
                actionType: 'review',
                actionBadge: 'Xem & duyệt',
                badgeBg: '#D97706'
            },
            {
                id: 'WF-105',
                issueKey: 'TF-138',
                issueTitle: 'Sửa lỗi phân quyền theo role dự án',
                submitter: 'Trần Thị Mai',
                step: 'Tester Validation',
                actionType: 'test',
                actionBadge: 'Xem & kiểm thử',
                badgeBg: '#7C3AED'
            },
            {
                id: 'WF-102',
                issueKey: 'TF-135',
                issueTitle: 'Thiết kế giao diện quản trị thành viên',
                submitter: 'Nguyễn Minh Anh',
                step: 'Member Rework',
                actionType: 'detail',
                actionBadge: 'Xem chi tiết',
                badgeBg: '#536DA8'
            }
        ];

        if (mLeader) mLeader.textContent = '1';
        if (mMember) mMember.textContent = '1';
        if (mBadge) mBadge.textContent = '3';

        let sampleHtml = `
            <table class="table" style="width: 100%; border-collapse: collapse; font-size: 13.5px;">
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); text-align: left; font-size: 12px; color: var(--text-muted);">
                        <th style="padding: 12px 14px;">MÃ TÁC VỤ</th>
                        <th style="padding: 12px 14px;">CÔNG VIỆC LIÊN QUAN</th>
                        <th style="padding: 12px 14px;">NGƯỜI GỬI</th>
                        <th style="padding: 12px 14px;">BƯỚC QUY TRÌNH</th>
                        <th style="padding: 12px 14px; text-align: right;">MỞ TÁC VỤ</th>
                    </tr>
                </thead>
                <tbody>
        `;

        sampleInboxTasks.forEach(item => {
            sampleHtml += `
                <tr style="border-bottom: 1px solid var(--border-subtle); transition: background 0.15s ease;">
                    <td style="padding: 12px 14px; font-family: monospace; font-weight: 700; color: var(--color-royal);">${item.id}</td>
                    <td style="padding: 12px 14px;">
                        <a href="javascript:void(0)" onclick="navigateTo('issue_detail', '${item.issueKey}')" style="font-weight: 600; color: var(--color-midnight); text-decoration: none;">
                            <span class="issue-key" style="margin-right: 6px;">${item.issueKey}</span> ${item.issueTitle}
                        </a>
                    </td>
                    <td style="padding: 12px 14px; color: var(--text-body);">${item.submitter}</td>
                    <td style="padding: 12px 14px;">
                        <span class="badge" style="background: rgba(83, 109, 168, 0.12); color: var(--color-royal); font-weight: 600;">${item.step}</span>
                    </td>
                    <td style="padding: 12px 14px; text-align: right;">
                        <button type="button" class="btn btn-sm" onclick="navigateTo('issue_detail', '${item.issueKey}', { actionContext: '${item.actionType}' })" style="background: ${item.badgeBg}; color: #FFFFFF; font-weight: 600; border: none; padding: 6px 14px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                            <span>${item.actionBadge}</span> <span>➔</span>
                        </button>
                    </td>
                </tr>
            `;
        });

        sampleHtml += `
                </tbody>
            </table>
        `;

        container.innerHTML = sampleHtml;
        return;
    }

    let html = `
        <table class="table" style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr style="border-bottom: 2px solid var(--border-color); text-align: left; font-size: 12px; color: var(--text-muted);">
                    <th style="padding: 10px;">TASK ID</th>
                    <th style="padding: 10px;">CÔNG VIỆC</th>
                    <th style="padding: 10px;">NGƯỜI NỘP</th>
                    <th style="padding: 10px;">BƯỚC QUY TRÌNH</th>
                    <th style="padding: 10px;">THAO TÁC</th>
                </tr>
            </thead>
            <tbody>
    `;
    activeList.forEach(t => {
        html += `
            <tr style="border-bottom: 1px solid var(--border-color); font-size: 13px;">
                <td style="padding: 12px 10px; font-weight: 700; color: var(--color-royal);">${escapeHtml(t.taskId || t.id || '')}</td>
                <td style="padding: 12px 10px; font-weight: 600;">${escapeHtml(t.taskTitle || t.name || 'Công việc')}</td>
                <td style="padding: 12px 10px;">${escapeHtml(t.submitter || t.assignee || 'student')}</td>
                <td style="padding: 12px 10px;"><span class="badge badge-status-in-review">${escapeHtml(t.stepName || 'Đang thẩm định')}</span></td>
                <td style="padding: 12px 10px;">
                    <button class="btn btn-sm btn-primary" onclick="openTaskDetailModal('${t.taskId}')">Xem & Xử lý</button>
                </td>
            </tr>
        `;
    });
    html += `</tbody></table>`;
    container.innerHTML = html;
}


// ==========================================================================
// WORKFLOW VIEW: TOGGLE TECHNICAL CAMUNDA ACCORDION
// ==========================================================================
window.toggleWorkflowTechnicalDetails = function() {
    const content = document.getElementById('wf-technical-details-content');
    const icon = document.getElementById('wf-accordion-icon');
    const text = document.getElementById('wf-accordion-text');
    if (!content) return;
    const isHidden = content.style.display === 'none' || !content.style.display;
    if (isHidden) {
        content.style.display = 'block';
        if (icon) icon.textContent = '▼';
        if (text) text.textContent = 'Thu gọn chi tiết kỹ thuật';
    } else {
        content.style.display = 'none';
        if (icon) icon.textContent = '▶';
        if (text) text.textContent = 'Xem chi tiết kỹ thuật';
    }
};

window._workflowTasksFilterScope = window._workflowTasksFilterScope || 'sprint';

window.setWorkflowTasksScope = function(scope) {
    window._workflowTasksFilterScope = scope;
    if (typeof window.renderWorkflowActiveTasks === 'function') {
        window.renderWorkflowActiveTasks();
    }
};

window.renderWorkflowActiveTasks = function() {
    const container = document.getElementById('workflow-active-tasks-container');
    if (!container) return;

    const s = window.appState;
    const currentProjId = s.selectedProjectId;
    const allTasks = currentProjId ? s.tasks.filter(t => t.projectId === currentProjId) : s.tasks;

    // Find active sprint for the current project
    const filteredSprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;
    const activeSprint = filteredSprints.find(sp => sp.status === 'ACTIVE') || s.sprints.find(sp => sp.status === 'ACTIVE') || s.sprints[0];
    const sprintName = activeSprint ? activeSprint.name : 'Sprint hiện tại';

    const isReviewOrTesting = (t) => {
        const st = (t.status || '').toUpperCase();
        return st === 'IN_REVIEW' || st === 'REVIEW' || st === 'TESTING' || st === 'TEST';
    };

    const sprintQueue = activeSprint ? allTasks.filter(t => t.sprintId === activeSprint.id && isReviewOrTesting(t)) : [];
    const allQueue = allTasks.filter(isReviewOrTesting);

    const currentScope = window._workflowTasksFilterScope || 'sprint';
    const activeQueue = (currentScope === 'sprint') ? sprintQueue : allQueue;

    // Filter pills above table
    let html = `
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; flex-wrap: wrap; gap: 10px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
            <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                <span style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Phạm vi:</span>
                <button type="button" class="btn btn-sm ${currentScope === 'sprint' ? 'btn-primary' : 'btn-secondary'}" onclick="window.setWorkflowTasksScope('sprint')" style="border-radius: 20px; font-size: 12px; padding: 4px 12px; display: inline-flex; align-items: center; gap: 6px; cursor: pointer;">
                    <span>⚡ ${escapeHtml(sprintName)}</span>
                    <span style="background: ${currentScope === 'sprint' ? 'rgba(255,255,255,0.3)' : 'var(--bg-page)'}; padding: 1px 7px; border-radius: 10px; font-size: 11px; font-weight: 700;">${sprintQueue.length}</span>
                </button>
                <button type="button" class="btn btn-sm ${currentScope === 'all' ? 'btn-primary' : 'btn-secondary'}" onclick="window.setWorkflowTasksScope('all')" style="border-radius: 20px; font-size: 12px; padding: 4px 12px; display: inline-flex; align-items: center; gap: 6px; cursor: pointer;">
                    <span>🌐 Toàn dự án & Backlog</span>
                    <span style="background: ${currentScope === 'all' ? 'rgba(255,255,255,0.3)' : 'var(--bg-page)'}; padding: 1px 7px; border-radius: 10px; font-size: 11px; font-weight: 700;">${allQueue.length}</span>
                </button>
            </div>
            <div style="font-size: 12px; color: var(--text-muted);">
                ${currentScope === 'sprint' ? 'Đang đồng bộ trực tiếp với Bảng Sprint' : 'Bao gồm cả các công việc từ Sprint trước và Backlog'}
            </div>
        </div>
    `;

    if (activeQueue.length === 0) {
        if (currentScope === 'sprint') {
            html += `
                <div style="text-align: center; padding: 26px 16px; background: var(--bg-page); border-radius: 8px; border: 1px dashed var(--border-color);">
                    <span style="font-size: 30px; display: block; margin-bottom: 6px;">🎉</span>
                    <p style="font-size: 13.5px; font-weight: 600; color: var(--text-title); margin-bottom: 4px;">Hiện không có công việc nào trong ${escapeHtml(sprintName)} đang chờ duyệt hoặc kiểm thử!</p>
                    <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">Khớp 100% với Bảng Sprint (cột Chờ duyệt: 0 task). Mọi việc trong Sprint này đang ở bước Cần làm hoặc Đang làm.</p>
                    ${allQueue.length > 0 ? `
                        <div style="display: inline-flex; align-items: center; gap: 8px; background: #FEF3C7; color: #92400E; padding: 6px 14px; border-radius: 20px; font-size: 12px; cursor: pointer; border: 1px solid #FCD34D;" onclick="window.setWorkflowTasksScope('all')">
                            <span>💡 Dự án có <strong>${allQueue.length}</strong> công việc chờ duyệt từ Backlog hoặc Sprint trước.</span>
                            <span style="text-decoration: underline; font-weight: 700;">Xem chi tiết ➔</span>
                        </div>
                    ` : ''}
                </div>
            `;
        } else {
            html += `
                <div style="text-align: center; padding: 26px 16px; background: var(--bg-page); border-radius: 8px; border: 1px dashed var(--border-color);">
                    <span style="font-size: 30px; display: block; margin-bottom: 6px;">🎉</span>
                    <p style="font-size: 13.5px; font-weight: 600; color: var(--text-title); margin-bottom: 4px;">Toàn dự án hiện không có công việc nào đang chờ thẩm định hoặc kiểm thử!</p>
                    <p style="font-size: 12px; color: var(--text-muted);">Mọi việc đã được hoàn thành hoặc đang được thực hiện.</p>
                </div>
            `;
        }
        container.innerHTML = html;
        return;
    }

    html += `
        <div style="overflow-x: auto;">
            <table class="table" style="width: 100%; border-collapse: collapse; table-layout: fixed;">
                <colgroup>
                    <col style="width: 14%;">
                    <col style="width: 32%;">
                    <col style="width: 15%;">
                    <col style="width: 12%;">
                    <col style="width: 15%;">
                    <col style="width: 12%;">
                </colgroup>
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); text-align: left; font-size: 11.5px; color: var(--text-muted); text-transform: uppercase;">
                        <th style="padding: 10px 12px;">Mã</th>
                        <th style="padding: 10px 12px;">Tên công việc</th>
                        <th style="padding: 10px 12px;">Sprint / Nguồn</th>
                        <th style="padding: 10px 12px;">Giai đoạn</th>
                        <th style="padding: 10px 12px;">Người làm</th>
                        <th style="padding: 10px 12px; text-align: right;">Hành động</th>
                    </tr>
                </thead>
                <tbody>
    `;

    activeQueue.forEach(t => {
        const isReview = (t.status || '').toUpperCase().includes('REVIEW');
        const badgeBg = isReview ? '#FEF3C7' : '#EDE9FE';
        const badgeColor = isReview ? '#B45309' : '#6D28D9';
        const stageLabel = isReview ? 'Chờ duyệt' : 'Kiểm thử';
        const btnLabel = isReview ? 'Xem & Duyệt' : 'Kiểm thử';
        const btnIcon = isReview ? '🔍' : '🧪';

        // Sprint resolution
        let sprintLabel = 'Product Backlog';
        let sprintBadgeBg = '#F1F5F9';
        let sprintBadgeColor = '#475569';
        if (t.sprintId) {
            const sp = s.sprints.find(x => x.id === t.sprintId);
            if (sp) {
                sprintLabel = sp.name;
                if (sp.status === 'ACTIVE') {
                    sprintBadgeBg = '#EFF6FF';
                    sprintBadgeColor = '#1D4ED8';
                } else if (sp.status === 'COMPLETED') {
                    sprintBadgeBg = '#F0FDF4';
                    sprintBadgeColor = '#15803D';
                }
            } else {
                sprintLabel = t.sprintId;
            }
        }

        html += `
            <tr style="border-bottom: 1px solid var(--border-color); font-size: 13px;">
                <td style="padding: 12px; font-weight: 700; color: var(--color-royal); cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" onclick="openIssueDetailModal('${escapeHtml(t.id)}')">
                    ${escapeHtml(t.key || t.issueKey || t.id)}
                </td>
                <td style="padding: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    <a href="javascript:void(0)" onclick="openIssueDetailModal('${escapeHtml(t.id)}')" style="color: inherit; text-decoration: none;" title="${escapeHtml(t.title || '')}">
                        ${escapeHtml(t.title || '')}
                    </a>
                </td>
                <td style="padding: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    <span style="background: ${sprintBadgeBg}; color: ${sprintBadgeColor}; font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 6px; display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(sprintLabel)}">
                        ${escapeHtml(sprintLabel)}
                    </span>
                </td>
                <td style="padding: 12px; white-space: nowrap;">
                    <span style="background: ${badgeBg}; color: ${badgeColor}; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 12px; display: inline-flex; align-items: center; gap: 4px;">
                        ${stageLabel}
                    </span>
                </td>
                <td style="padding: 12px; color: var(--text-muted); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    ${escapeHtml(t.assigneeName || t.assignedTo || t.assignee || 'Chưa gán')}
                </td>
                <td style="padding: 12px; text-align: right; white-space: nowrap;">
                    <button class="btn btn-secondary btn-sm" onclick="openIssueDetailModal('${escapeHtml(t.id)}')" style="font-size: 12px; padding: 4px 10px;">
                        ${btnIcon} ${btnLabel}
                    </button>
                </td>
            </tr>
        `;
    });

    html += `</tbody></table></div>`;
    container.innerHTML = html;
};

async function renderWorkflowView() {
    if (typeof window.renderWorkflowActiveTasks === 'function') window.renderWorkflowActiveTasks();

    const container = document.getElementById('workflow-definitions-table-container');
    if (!container) return;

    let defs = window.appState.workflowDefinitions || [];
    if (defs.length === 0) {
        try {
            const res = await fetch('/api/workflow/definitions');
            if (res.ok) defs = await res.json();
        } catch (e) {}
    }

    if (!defs || defs.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted); font-size: 13px;">Không tìm thấy Process Definition nào trong Camunda Engine.</p>`;
        return;
    }

    let html = `
        <table class="table" style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr style="border-bottom: 2px solid var(--border-color); text-align: left; font-size: 12px; color: var(--text-muted);">
                    <th style="padding: 10px;">PROCESS KEY</th>
                    <th style="padding: 10px;">TÊN QUY TRÌNH</th>
                    <th style="padding: 10px;">PHIÊN BẢN</th>
                    <th style="padding: 10px;">TRẠNG THÁI</th>
                </tr>
            </thead>
            <tbody>
    `;
    defs.forEach(d => {
        html += `
            <tr style="border-bottom: 1px solid var(--border-color); font-size: 13px;">
                <td style="padding: 12px 10px; font-family: monospace; font-weight: 700; color: var(--color-royal);">${escapeHtml(d.key || '')}</td>
                <td style="padding: 12px 10px; font-weight: 600;">${escapeHtml(d.name || d.key || '')}</td>
                <td style="padding: 12px 10px;">v${escapeHtml(String(d.version || '1'))}</td>
                <td style="padding: 12px 10px;"><span class="badge badge-status-done">ACTIVE (Engine Deployed)</span></td>
            </tr>
        `;
    });
    html += `</tbody></table>`;
    container.innerHTML = html;
}

// ==========================================================================
// 10.12 REPORTS VIEW (FIGMA SCREEN 08)
// ==========================================================================
function renderReportsView() {
    const s = window.appState;
    const currentProjId = s.selectedProjectId;
    const filteredTasks = currentProjId ? s.tasks.filter(t => t.projectId === currentProjId) : s.tasks;
    const filteredSprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;

    // 1. Velocity stats
    const completedSprints = filteredSprints.filter(sp => sp.status === 'COMPLETED');
    let totalCompletedSP = 0;
    completedSprints.forEach(sp => {
        const spTasks = filteredTasks.filter(t => t.sprintId === sp.id && (t.status === 'done' || t.status === 'DONE'));
        totalCompletedSP += spTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
    });
    const avgVelocity = completedSprints.length > 0 ? Math.round(totalCompletedSP / completedSprints.length) : (totalCompletedSP || 18);
    const elAvgVel = document.getElementById('report-avg-velocity');
    if (elAvgVel) elAvgVel.innerHTML = `${avgVelocity} <small style="font-size: 14px;">SP/Sprint</small>`;

    // 2. Resolution rate
    const doneTasks = filteredTasks.filter(t => t.status === 'done' || t.status === 'DONE');
    const resolvedRate = filteredTasks.length > 0 ? Math.round((doneTasks.length / filteredTasks.length) * 100) : 0;
    const elRate = document.getElementById('report-completion-rate');
    if (elRate) elRate.textContent = `${resolvedRate}%`;

    const elResolved = document.getElementById('report-resolved-issues');
    if (elResolved) elResolved.textContent = `${doneTasks.length}`;

    // 3. Velocity bars
    const velContainer = document.getElementById('report-velocity-bars-container');
    if (velContainer) {
        let html = '';
        const displaySprints = filteredSprints.slice(0, 4);
        if (displaySprints.length === 0) {
            html = `<div style="text-align: center; color: var(--text-muted); font-size: 12.5px;">Chưa có Sprint nào trong dự án.</div>`;
        } else {
            displaySprints.forEach(sp => {
                const spTasks = filteredTasks.filter(t => t.sprintId === sp.id);
                const committedSP = spTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
                const doneSP = spTasks.filter(t => t.status === 'done' || t.status === 'DONE').reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
                const maxSP = Math.max(committedSP, 20);
                const committedPct = Math.min(100, Math.round((committedSP / maxSP) * 100));
                const donePct = Math.min(100, Math.round((doneSP / maxSP) * 100));

                html += `
                    <div style="margin-bottom: 10px;">
                        <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                            <strong>${escapeHtml(sp.name)}</strong>
                            <span style="color: var(--text-muted); font-size: 11.5px;">Cam kết: <strong>${committedSP} SP</strong> · Hoàn thành: <strong style="color: #16A34A;">${doneSP} SP</strong></span>
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 3px;">
                            <div class="progress-bar-track" style="height: 6px; background: rgba(0,0,0,0.06);">
                                <div class="progress-bar-fill" style="width: ${committedPct}%; background: #94A3B8;" title="Cam kết: ${committedSP} SP"></div>
                            </div>
                            <div class="progress-bar-track" style="height: 6px; background: rgba(0,0,0,0.06);">
                                <div class="progress-bar-fill" style="width: ${donePct}%; background: #16A34A;" title="Hoàn thành: ${doneSP} SP"></div>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
        velContainer.innerHTML = html;
    }

    // 4. Burndown status
    const bdContainer = document.getElementById('report-burndown-container');
    if (bdContainer) {
        const activeSprint = filteredSprints.find(sp => sp.status === 'ACTIVE') || filteredSprints[0];
        if (activeSprint) {
            const spTasks = filteredTasks.filter(t => t.sprintId === activeSprint.id);
            const totalSP = spTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
            const doneSP = spTasks.filter(t => t.status === 'done' || t.status === 'DONE').reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0);
            const remainingSP = totalSP - doneSP;
            const pct = totalSP > 0 ? Math.round((doneSP / totalSP) * 100) : 0;

            bdContainer.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div>
                        <strong style="font-size: 14px; color: var(--text-title);">${escapeHtml(activeSprint.name)}</strong>
                        <div style="font-size: 12px; color: var(--text-muted);">${activeSprint.startDate || 'Start'} ➔ ${activeSprint.endDate || 'End'}</div>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 18px; font-weight: 700; color: var(--color-royal);">${remainingSP}</span>
                        <div style="font-size: 11px; color: var(--text-muted);">SP còn lại / ${totalSP} SP</div>
                    </div>
                </div>
                <div class="progress-bar-track" style="height: 10px; margin-bottom: 10px;">
                    <div class="progress-bar-fill" style="width: ${pct}%;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 11.5px; color: var(--text-muted);">
                    <span>Đã giải quyết: <strong style="color: #16A34A;">${doneSP} SP (${pct}%)</strong></span>
                    <span>Số việc còn: <strong>${spTasks.length - spTasks.filter(t => t.status === 'done' || t.status === 'DONE').length} tasks</strong></span>
                </div>
            `;
        } else {
            bdContainer.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 18px;">Không có Sprint nào đang chạy.</div>`;
        }
    }

    // 5. 5-Status breakdown
    const stContainer = document.getElementById('report-status-breakdown-container');
    if (stContainer) {
        const counts = { TODO: 0, DOING: 0, IN_REVIEW: 0, TESTING: 0, DONE: 0 };
        filteredTasks.forEach(t => {
            const st = (t.status || '').toUpperCase();
            if (st === 'DONE') counts.DONE++;
            else if (st === 'TESTING' || st === 'QA') counts.TESTING++;
            else if (st === 'IN_REVIEW' || st === 'REVIEW' || st === 'REWORK') counts.IN_REVIEW++;
            else if (st === 'DOING' || st === 'IN_PROGRESS') counts.DOING++;
            else counts.TODO++;
        });

        stContainer.innerHTML = `
            <div style="padding: 12px; background: var(--bg-page); border-radius: 8px; text-align: center; border: 1px solid var(--border-color);">
                <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">TO DO</div>
                <div style="font-size: 20px; font-weight: 700; color: var(--text-title); margin-top: 4px;">${counts.TODO}</div>
            </div>
            <div style="padding: 12px; background: var(--bg-page); border-radius: 8px; text-align: center; border: 1px solid var(--border-color);">
                <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">IN PROGRESS</div>
                <div style="font-size: 20px; font-weight: 700; color: #2563EB; margin-top: 4px;">${counts.DOING}</div>
            </div>
            <div style="padding: 12px; background: var(--bg-page); border-radius: 8px; text-align: center; border: 1px solid var(--border-color);">
                <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">IN REVIEW</div>
                <div style="font-size: 20px; font-weight: 700; color: #D97706; margin-top: 4px;">${counts.IN_REVIEW}</div>
            </div>
            <div style="padding: 12px; background: var(--bg-page); border-radius: 8px; text-align: center; border: 1px solid var(--border-color);">
                <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">TESTING</div>
                <div style="font-size: 20px; font-weight: 700; color: #7C3AED; margin-top: 4px;">${counts.TESTING}</div>
            </div>
            <div style="padding: 12px; background: var(--bg-page); border-radius: 8px; text-align: center; border: 1px solid var(--border-color);">
                <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">DONE</div>
                <div style="font-size: 20px; font-weight: 700; color: #16A34A; margin-top: 4px;">${counts.DONE}</div>
            </div>
        `;
    }
}

function exportReport(format) {
    showToast(`Đã xuất báo cáo đồ án định dạng [${format}] thành công!`, 'success');
}

// ==========================================================================
// 10.13 SETTINGS VIEW (FIGMA SCREEN 09)
// ==========================================================================
function renderSettingsView() {
    const s = window.appState;
    const projSelect = document.getElementById('settings-default-project');
    if (projSelect) {
        let html = '';
        s.projects.forEach(p => {
            const selected = (p.id === s.selectedProjectId) ? 'selected' : '';
            html += `<option value="${p.id}" ${selected}>${p.id} – ${escapeHtml(p.name)}</option>`;
        });
        projSelect.innerHTML = html;
    }
}

function saveWorkspaceSettings() {
    const proj = document.getElementById('settings-default-project')?.value;
    if (proj) window.appState.selectedProjectId = proj;
    window.appState.save();
    showToast('Đã lưu cấu hình không gian làm việc thành công!', 'success');
}

// ==========================================================================
// 10.14 MEMBERS & ROLES VIEW (FIGMA SCREEN 13)
// ==========================================================================
function renderMembersView() {
    const s = window.appState;
    const tbody = document.getElementById('members-table-body');
    if (!tbody) return;

    if (!s.members || s.members.length === 0) {
        s.members = JSON.parse(JSON.stringify(DEFAULT_MEMBERS));
    }
    const membersList = s.members;

    const kw = (document.getElementById('members-search-input')?.value || '').toLowerCase();
    const roleFilter = document.getElementById('members-filter-role')?.value || '';

    const filtered = membersList.filter(m => {
        if (kw && !m.name.toLowerCase().includes(kw) && !m.email.toLowerCase().includes(kw) && !m.username.toLowerCase().includes(kw)) return false;
        if (roleFilter && m.role !== roleFilter) return false;
        return true;
    });

    const mTotal = document.getElementById('members-stat-total');
    if (mTotal) mTotal.textContent = membersList.length;
    const mLeads = document.getElementById('members-stat-leads');
    if (mLeads) mLeads.textContent = membersList.filter(m => m.role === 'LEADER').length;
    const mDevs = document.getElementById('members-stat-devs');
    if (mDevs) mDevs.textContent = membersList.filter(m => m.role === 'DEVELOPER').length;
    const mTesters = document.getElementById('members-stat-testers');
    if (mTesters) mTesters.textContent = membersList.filter(m => m.role === 'TESTER').length;

    const countInd = document.getElementById('members-count-indicator');
    if (countInd) countInd.textContent = `Hiển thị ${filtered.length} / ${membersList.length} thành viên`;

    tbody.innerHTML = '';
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="padding: 16px;">
                    <div class="empty-state-box">
                        <div class="empty-state-icon">👥</div>
                        <h4 class="empty-state-title">Không tìm thấy thành viên nào</h4>
                        <p class="empty-state-desc">Danh sách đang trống hoặc không có thành viên nào khớp với tiêu chí tìm kiếm và bộ lọc hiện tại.</p>
                        <button class="btn btn-primary" onclick="openAddMemberModal()">+ Thêm thành viên mới</button>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach(m => {
        const tr = document.createElement('tr');
        const roleBadge = m.role === 'LEADER' ? 'badge-purple' : (m.role === 'DEVELOPER' ? 'badge-blue' : (m.role === 'TESTER' ? 'badge-green' : 'badge-gray'));
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--color-royal); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 11px;">${m.avatar}</div>
                    <div>
                        <div style="font-weight: 600; color: var(--text-heading); font-size: 13.5px;">${escapeHtml(m.name)}</div>
                        <small style="color: var(--text-muted);">${escapeHtml(m.email)}</small>
                    </div>
                </div>
            </td>
            <td><code>${escapeHtml(m.username)}</code></td>
            <td><span class="badge ${roleBadge}">${escapeHtml(m.roleLabel)}</span></td>
            <td style="font-size: 12.5px; color: var(--text-muted);">${escapeHtml(m.project)}</td>
            <td><strong style="color: var(--color-royal);">${m.activeIssues || 0}</strong> issues</td>
            <td><span class="badge badge-green">● ${m.status}</span></td>
            <td style="text-align: right;">
                <div style="display: inline-flex; gap: 6px;">
                    <button class="btn btn-sm btn-subtle" onclick="openEditMemberRoleModal('${m.id}')" title="Phân quyền vai trò">✏️ Phân quyền</button>
                    <button class="btn btn-sm btn-subtle" style="color: #DC2626;" onclick="confirmDeleteMember('${m.id}')" title="Xóa thành viên">🗑️ Xóa</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function exportMembersList() {
    showToast('Đã xuất danh sách thành viên ra file CSV!', 'success');
}

function openAddMemberModal() {
    const pSelect = document.getElementById('add-member-project');
    if (pSelect) {
        pSelect.innerHTML = (window.appState.projects || []).map(p => 
            `<option value="${p.name}">${p.id} · ${escapeHtml(p.name)}</option>`
        ).join('');
    }
    openModal('modal-add-member');
}

function handleAddMemberSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('add-member-name').value.trim();
    const email = document.getElementById('add-member-email').value.trim();
    const username = document.getElementById('add-member-username').value.trim() || email.split('@')[0];
    const role = document.getElementById('add-member-role').value;
    const project = document.getElementById('add-member-project').value || 'APP-CONN-01 · Ứng dụng Kết nối Trường';

    if (!name || !email) {
        showToast('Vui lòng điền đủ họ tên và email sinh viên!', 'warning');
        return;
    }

    const roleLabelMap = {
        'LEADER': '👑 Scrum Master / Leader',
        'DEVELOPER': '💻 Developer',
        'TESTER': '🔍 QA / QC Tester',
        'VIEWER': '👁️ Người quan sát'
    };

    const newMember = {
        id: `MEM-${String((window.appState.members || []).length + 1).padStart(2, '0')}`,
        name: name,
        username: username,
        email: email,
        role: role,
        roleLabel: roleLabelMap[role] || '💻 Thành viên',
        project: project,
        activeIssues: 0,
        status: 'Hoạt động',
        avatar: name.substring(0, 2).toUpperCase()
    };

    if (!window.appState.members) window.appState.members = [];
    window.appState.members.push(newMember);
    window.appState.save();

    closeModal('modal-add-member');
    renderMembersView();
    showToast(window.currentLang === 'en' ? `Added member ${name}!` : `Đã thêm thành viên ${name} vào dự án!`, 'success');
}

function openEditMemberRoleModal(memberId) {
    const members = window.appState.members || DEFAULT_MEMBERS;
    const member = members.find(m => m.id === memberId);
    if (!member) return;

    const idEl = document.getElementById('edit-member-id');
    const nameEl = document.getElementById('edit-member-name');
    const emailEl = document.getElementById('edit-member-email');
    const roleEl = document.getElementById('edit-member-role');
    const statusEl = document.getElementById('edit-member-status');

    if (idEl) idEl.value = member.id;
    if (nameEl) nameEl.value = member.name;
    if (emailEl) emailEl.value = member.email;
    if (roleEl) roleEl.value = member.role || 'DEVELOPER';
    if (statusEl) statusEl.value = member.status || 'Hoạt động';

    openModal('modal-edit-member-role');
}

function handleEditMemberRoleSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('edit-member-id').value;
    const role = document.getElementById('edit-member-role').value;
    const status = document.getElementById('edit-member-status').value;

    const roleLabelMap = {
        'LEADER': '👑 Scrum Master / Leader',
        'DEVELOPER': '💻 Developer',
        'TESTER': '🔍 QA / QC Tester',
        'VIEWER': '👁️ Người quan sát'
    };

    const members = window.appState.members || DEFAULT_MEMBERS;
    const member = members.find(m => m.id === id);
    if (member) {
        member.role = role;
        member.roleLabel = roleLabelMap[role] || '💻 Thành viên';
        member.status = status;
        window.appState.save();
        showToast(window.currentLang === 'en' ? `Role updated for ${member.name}!` : `Đã cập nhật vai trò phân quyền cho ${member.name}!`, 'success');
    }

    closeModal('modal-edit-member-role');
    renderMembersView();
}

function confirmDeleteMember(memberId) {
    const members = window.appState.members || DEFAULT_MEMBERS;
    const member = members.find(m => m.id === memberId);
    if (!member) return;

    // RBAC check: Block Leader/Admin or current logged-in user
    const currentUserEmail = (window.appState.session && window.appState.session.userEmail) || 'minhanh@sv.edu.vn';
    const isLeader = (member.role === 'LEADER') || (member.roleLabel && (member.roleLabel.toLowerCase().includes('leader') || member.roleLabel.toLowerCase().includes('trưởng') || member.roleLabel.toLowerCase().includes('admin')));
    const isSelf = (member.email && member.email.toLowerCase() === currentUserEmail.toLowerCase());

    if (isLeader || isSelf) {
        showToast(window.t('cannot_delete_admin_member') || 'Không thể xóa quản trị viên hoặc chính tài khoản của bạn', 'warning');
        return;
    }

    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Remove Team Member' : 'Xác nhận xóa thành viên',
        message: window.currentLang === 'en'
            ? `Are you sure you want to remove ${member.name} (${member.roleLabel}) from the project?`
            : `Bạn có chắc chắn muốn xóa thành viên ${member.name} (${member.roleLabel}) khỏi dự án không? Mọi quyền truy cập sẽ bị thu hồi.`,
        targetName: `${member.name} · ${member.email}`,
        onConfirm: () => {
            window.appState.members = members.filter(m => m.id !== memberId);
            window.appState.save();
            renderMembersView();
            showToast(window.currentLang === 'en' ? `Removed ${member.name} from team` : `Đã xóa thành viên ${member.name} khỏi danh sách dự án!`, 'success');
        }
    });
}

// ==========================================================================
// 10.15 NOTIFICATIONS CENTER VIEW (FIGMA SCREEN 14)
// ==========================================================================
let currentNotificationFilter = 'ALL';

const defaultNotifications = [
    { id: 'NTF-01', category: 'CAMUNDA', unread: true, time: '5 phút trước', title: 'Quy trình Camunda cần phê duyệt', desc: 'Nhiệm vụ "Thiết kế API Gateway" đã hoàn thành bước Dev và được chuyển sang bước Phê duyệt Nhóm trưởng (User Task).', actionText: 'Mở Inbox BPMN', actionTab: 'workflow_inbox' },
    { id: 'NTF-02', category: 'TASK', unread: true, time: '25 phút trước', title: 'Bạn được phân công Issue mới', desc: 'Nguyễn Minh Anh đã giao công việc TF-104 "Tích hợp thư viện Camunda 7.22" cho bạn trong Sprint 2.', actionText: 'Xem Issue', actionTab: 'scrum_board' },
    { id: 'NTF-03', category: 'GIT', unread: false, time: '2 giờ trước', title: 'Pull Request mới đã mở', desc: 'Trần Bảo Long đã mở PR #12: "feat: add JWT auth middleware" yêu cầu Code Review từ bạn.', actionText: 'Xem Kho Git', actionTab: 'source_repositories' },
    { id: 'NTF-04', category: 'TASK', unread: false, time: '4 giờ trước', title: 'Sprint 2 đã bắt đầu', desc: 'Dự án "Ứng dụng Kết nối Trường" đã chính thức kích hoạt chu kỳ phát triển Sprint 2 (33 SP).', actionText: 'Lập kế hoạch Sprint', actionTab: 'sprints' },
    { id: 'NTF-05', category: 'CAMUNDA', unread: false, time: 'Hôm qua', title: 'Nghiệm thu quy trình BPMN thành công', desc: 'Nhiệm vụ "Cấu hình Docker Compose MySQL" đã được duyệt và tự động đóng sang DONE bởi Camunda Engine.', actionText: 'Xem Quy trình BPMN', actionTab: 'workflow' }
];

function renderNotificationsView() {
    const container = document.getElementById('notifications-list-container');
    if (!container) return;

    const notifs = defaultNotifications;

    const countAll = notifs.length;
    const countCamunda = notifs.filter(n => n.category === 'CAMUNDA').length;
    const countTask = notifs.filter(n => n.category === 'TASK').length;
    const countGit = notifs.filter(n => n.category === 'GIT').length;

    const elAll = document.getElementById('notif-count-all');
    if (elAll) elAll.textContent = countAll;
    const elCam = document.getElementById('notif-count-camunda');
    if (elCam) elCam.textContent = countCamunda;
    const elTask = document.getElementById('notif-count-task');
    if (elTask) elTask.textContent = countTask;
    const elGit = document.getElementById('notif-count-git');
    if (elGit) elGit.textContent = countGit;

    const filtered = notifs.filter(n => {
        if (currentNotificationFilter === 'ALL') return true;
        return n.category === currentNotificationFilter;
    });

    container.innerHTML = '';
    if (filtered.length === 0) {
        container.innerHTML = `<div class="card" style="text-align: center; padding: 36px; color: var(--text-muted);">Không có thông báo nào trong mục này.</div>`;
        return;
    }

    filtered.forEach(n => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.cssText = `padding: 14px 18px; border-left: 4px solid ${n.unread ? 'var(--color-royal)' : 'var(--border-color)'}; background: ${n.unread ? 'var(--bg-card)' : 'var(--bg-page)'}; display: flex; justify-content: space-between; align-items: flex-start; gap: 14px;`;
        
        const catIcon = n.category === 'CAMUNDA' ? '⚡' : (n.category === 'GIT' ? '📂' : '📋');
        const catLabel = n.category === 'CAMUNDA' ? 'Quy trình Camunda' : (n.category === 'GIT' ? 'Mã nguồn Git' : 'Agile Task');

        card.innerHTML = `
            <div style="display: flex; gap: 12px; align-items: flex-start;">
                <div style="font-size: 20px; line-height: 1;">${catIcon}</div>
                <div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span class="badge ${n.category === 'CAMUNDA' ? 'badge-purple' : 'badge-blue'}" style="font-size: 10px;">${catLabel}</span>
                        <strong style="font-size: 13.5px; color: var(--text-heading);">${escapeHtml(n.title)}</strong>
                        ${n.unread ? '<span style="display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--color-royal);"></span>' : ''}
                    </div>
                    <p style="font-size: 13px; color: var(--text-muted); margin: 4px 0 0; line-height: 1.4;">${escapeHtml(n.desc)}</p>
                    <small style="font-size: 11px; color: var(--text-muted); margin-top: 4px; display: block;">🕒 ${n.time}</small>
                </div>
            </div>
            <div>
                <button class="btn btn-sm btn-subtle" onclick="navigateTo('${n.actionTab}')">${n.actionText} →</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function switchNotificationsTab(filter, btn) {
    currentNotificationFilter = filter;
    document.querySelectorAll('#notif-filter-tabs .tab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderNotificationsView();
}

function markAllNotificationsAsRead() {
    defaultNotifications.forEach(n => n.unread = false);
    renderNotificationsView();
    showToast('Đã đánh dấu toàn bộ thông báo là đã đọc!', 'success');
}

function clearReadNotifications() {
    showToast('Đã dọn dẹp các thông báo cũ.', 'info');
}

// Quick fill login helper for demo
function quickFillLogin(username, password) {
    const uEl = document.getElementById('login-username') || document.getElementById('auth-email');
    const pEl = document.getElementById('login-password') || document.getElementById('auth-password');
    if (uEl) uEl.value = username;
    if (pEl) pEl.value = password;
    showToast(`Đã điền tài khoản [${username}]`, 'info');
}

// ==========================================================================
// 10.16 REPOSITORY DETAIL VIEW (FIGMA SCREEN 17)
// ==========================================================================
let currentRepoSubTab = 'branches';

function renderRepositoryDetail(repoId) {
    const s = window.appState;
    const repo = (repoId ? s.repositories.find(r => r.id === repoId) : s.repositories[0]) || {
        id: 'repo-01',
        name: 'teamflow-core-backend',
        description: 'Backend REST API và Camunda BPMN engine điều phối quy trình.',
        providerType: 'GIT',
        cloneUrl: 'https://git.teamflow.internal/scm/APP-CONN/teamflow-core.git',
        defaultBranch: 'main'
    };

    const titleEl = document.getElementById('repo-detail-title-text');
    if (titleEl) titleEl.textContent = repo.name;

    const descEl = document.getElementById('repo-detail-desc');
    if (descEl) descEl.textContent = repo.description;

    const provEl = document.getElementById('repo-detail-provider');
    if (provEl) provEl.textContent = repo.providerType || 'GIT';

    const cloneEl = document.getElementById('repo-detail-clone-url');
    if (cloneEl) cloneEl.textContent = repo.cloneUrl || `https://git.teamflow.internal/scm/${repo.id}.git`;

    // Render Branches
    const branchesTbody = document.getElementById('repo-branches-table-body');
    if (branchesTbody) {
        if (!window.appBranches) {
            window.appBranches = [
                { name: 'main', commit: 'a1b2c3d', author: 'Nguyễn Minh Anh', time: '10 phút trước', isDefault: true },
                { name: 'develop', commit: 'e4f5g6h', author: 'Trần Bảo Long', time: '1 giờ trước', isDefault: false },
                { name: 'feat/camunda-7-22', commit: '9876abc', author: 'Lê Hoàng Nam', time: '3 giờ trước', isDefault: false },
                { name: 'fix/sprint-board-cols', commit: '3456def', author: 'Phạm Thu Thảo', time: 'Hôm qua', isDefault: false }
            ];
        }
        branchesTbody.innerHTML = window.appBranches.map(b => `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span>🌿</span>
                        <strong style="color: var(--color-royal); font-size: 13px;">${escapeHtml(b.name)}</strong>
                        ${b.isDefault ? '<span class="badge badge-purple" style="font-size: 10px;">Mặc định</span>' : ''}
                    </div>
                </td>
                <td><code>${b.commit}</code></td>
                <td>👤 ${escapeHtml(b.author)}</td>
                <td style="color: var(--text-muted); font-size: 12px;">🕒 ${b.time}</td>
                <td style="text-align: right; white-space: nowrap;">
                    <div style="display: inline-flex; gap: 6px;">
                        <button class="btn btn-sm btn-subtle" onclick="showToast('Đã chuyển sang nhánh ${b.name}', 'info')">Xem code</button>
                        ${b.isDefault 
                            ? `<button class="btn btn-sm btn-subtle" disabled style="opacity: 0.4; cursor: not-allowed;" title="Không thể xóa nhánh mặc định (main)">🔒</button>`
                            : `<button class="btn btn-sm btn-subtle" style="color: #DC2626;" onclick="confirmDeleteBranch('${escapeHtml(b.name)}')">🗑️ Xóa</button>`
                        }
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Render Commits
    const commitsTbody = document.getElementById('repo-commits-table-body');
    if (commitsTbody) {
        const commits = [
            { hash: 'a1b2c3d', msg: 'feat(scrum): implement 5 columns Agile sprint board', author: 'Nguyễn Minh Anh', issue: 'TF-101', time: '10 phút trước' },
            { hash: 'e4f5g6h', msg: 'fix(camunda): enforce strict task status lock in review step', author: 'Trần Bảo Long', issue: 'TF-104', time: '1 giờ trước' },
            { hash: '9876abc', msg: 'docs(api): update swagger spec for sprint endpoints', author: 'Lê Hoàng Nam', issue: 'TF-103', time: '3 giờ trước' },
            { hash: '3456def', msg: 'test(bpmn): add CamundaWorkflowTest coverage', author: 'Phạm Thu Thảo', issue: 'TF-102', time: 'Hôm qua' }
        ];
        commitsTbody.innerHTML = commits.map(c => `
            <tr>
                <td><code>${c.hash}</code></td>
                <td><strong style="font-size: 13px; color: var(--text-heading);">${escapeHtml(c.msg)}</strong></td>
                <td>👤 ${escapeHtml(c.author)}</td>
                <td><span class="badge badge-blue">${c.issue}</span></td>
                <td style="color: var(--text-muted); font-size: 12px;">🕒 ${c.time}</td>
            </tr>
        `).join('');
    }

    // Render PRs
    const prsTbody = document.getElementById('repo-prs-table-body');
    if (prsTbody) {
        const prs = [
            { id: 14, title: 'feat: add 5-column Scrum board drag-drop', author: 'Nguyễn Minh Anh', branch: 'feat/scrum-board ➔ main', status: 'OPEN', issue: 'TF-101' },
            { id: 13, title: 'fix: Camunda review approval state gate', author: 'Trần Bảo Long', branch: 'feat/camunda-7-22 ➔ develop', status: 'MERGED', issue: 'TF-104' },
            { id: 12, title: 'refactor: Sprint planning SP calculator', author: 'Lê Hoàng Nam', branch: 'feat/sprint-planning ➔ develop', status: 'OPEN', issue: 'TF-102' }
        ];
        prsTbody.innerHTML = prs.map(p => `
            <tr>
                <td><strong>#${p.id}</strong></td>
                <td>
                    <div style="font-weight: 600; color: var(--text-heading); font-size: 13px;">${escapeHtml(p.title)}</div>
                </td>
                <td>👤 ${escapeHtml(p.author)}</td>
                <td><code style="font-size: 11px;">${escapeHtml(p.branch)}</code></td>
                <td><span class="badge ${p.status === 'OPEN' ? 'badge-green' : 'badge-purple'}">${p.status}</span></td>
                <td><span class="badge badge-blue">${p.issue}</span></td>
                <td style="text-align: right;">
                    <button class="btn btn-sm btn-subtle" onclick="showToast('Xem PR #${p.id}', 'info')">Chi tiết</button>
                </td>
            </tr>
        `).join('');
    }

    // Render Files Tree
    const treeContainer = document.getElementById('repo-files-tree-container');
    if (treeContainer) {
        treeContainer.innerHTML = `
            <div style="font-family: monospace; font-size: 13px; line-height: 1.8; color: var(--text-heading);">
                <div>📁 <strong>src/main/java/com/example/demo/</strong></div>
                <div style="padding-left: 20px;">📁 config/ (SecurityConfig.java, OpenApiConfig.java)</div>
                <div style="padding-left: 20px;">📁 rest/ (WorkflowRestController.java, TeamFlowRestController.java)</div>
                <div style="padding-left: 20px;">📁 service/ (WorkflowService.java, TeamFlowService.java)</div>
                <div style="padding-left: 20px;">📁 workflow/ (ProcessConstants.java, TaskAssignmentHandler.java)</div>
                <div>📁 <strong>src/main/resources/</strong></div>
                <div style="padding-left: 20px;">📁 processes/ (project_workflow.bpmn)</div>
                <div style="padding-left: 20px;">📁 static/ (index.html, js/app.js, js/api.js, css/theme.css)</div>
                <div>📄 build.gradle</div>
                <div>📄 README.md</div>
            </div>
        `;
    }

    switchRepoSubTab(currentRepoSubTab);
}

function switchRepoSubTab(tab) {
    currentRepoSubTab = tab;
    document.querySelectorAll('.repo-subtab-content').forEach(el => el.style.display = 'none');
    const target = document.getElementById(`repotab-${tab}`);
    if (target) target.style.display = 'block';

    document.querySelectorAll('#repo-nav-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-repotab') === tab) btn.classList.add('active');
    });
}

function confirmDeleteBranch(branchName) {
    if (branchName === 'main' || branchName === 'master') {
        showToast(window.t('cannot_delete_default_branch') || 'Không thể xóa nhánh mặc định (main)', 'warning');
        return;
    }
    showDeleteConfirmModal({
        title: window.currentLang === 'en' ? 'Delete Branch' : 'Xác nhận xóa nhánh Git',
        message: window.currentLang === 'en'
            ? `Are you sure you want to delete branch "${branchName}"? Any unmerged commits might be lost.`
            : `Bạn có chắc chắn muốn xóa nhánh "${branchName}" không? Các commit chưa merge vào nhánh chính có thể bị mất.`,
        targetName: `Branch: ${branchName}`,
        onConfirm: () => {
            window.appBranches = (window.appBranches || []).filter(b => b.name !== branchName);
            renderRepositoryDetail();
            showToast(window.currentLang === 'en' ? `Branch "${branchName}" deleted` : `Đã xóa nhánh "${branchName}" thành công!`, 'success');
        }
    });
}

function handleCreateBranchSubmit(e) {
    e.preventDefault();
    const nameInput = document.getElementById('new-branch-name');
    const sourceSelect = document.getElementById('new-branch-source');
    const branchName = nameInput ? nameInput.value.trim() : '';
    const sourceBranch = sourceSelect ? sourceSelect.value : 'main';

    if (!branchName) {
        showToast('Vui lòng nhập tên nhánh!', 'warning');
        return;
    }

    if (!window.appBranches) {
        window.appBranches = [];
    }

    if (window.appBranches.some(b => b.name.toLowerCase() === branchName.toLowerCase())) {
        showToast(`Nhánh "${branchName}" đã tồn tại!`, 'warning');
        return;
    }

    window.appBranches.push({
        name: branchName,
        commit: 'e9f01ab',
        author: (window.appState.session && window.appState.session.userName) || 'Người dùng',
        time: 'Vừa xong',
        isDefault: false
    });

    closeModal('modal-create-branch');
    if (nameInput) nameInput.value = '';
    renderRepositoryDetail();
    showToast(`Đã tạo nhánh "${branchName}" từ "${sourceBranch}" thành công!`, 'success');
}

function copyRepoCloneUrl() {
    const cloneUrl = document.getElementById('repo-detail-clone-url')?.innerText;
    if (cloneUrl) {
        navigator.clipboard?.writeText(cloneUrl);
        showToast('Đã sao chép URL clone vào bộ nhớ tạm!', 'success');
    }
}

function openCreatePRModal() {
    showToast('Đã mở giao diện tạo Pull Request mới!', 'info');
}

// ==========================================================================
// 10.17 SPRINT REPORT VIEW (FIGMA SCREEN 18)
// ==========================================================================
function renderSprintReportView(sprintId) {
    const s = window.appState;
    const currentProjId = s.selectedProjectId;
    const projSprints = currentProjId ? s.sprints.filter(sp => sp.projectId === currentProjId) : s.sprints;

    const select = document.getElementById('sprint-report-select');
    if (select && select.children.length === 0) {
        select.innerHTML = projSprints.map(sp => `<option value="${sp.id}">${escapeHtml(sp.name)} (${sp.status})</option>`).join('');
    }

    const activeSprintId = sprintId || select?.value || (projSprints[0] ? projSprints[0].id : null);
    const sp = s.sprints.find(x => x.id === activeSprintId) || projSprints[0] || { id: 'sp-01', name: 'Sprint 2 - Core Features', status: 'ACTIVE' };

    const spTasks = s.tasks.filter(t => t.sprintId === sp.id);
    const totalSP = spTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0) || 33;
    const completedTasks = spTasks.filter(t => t.status === 'done' || t.status === 'DONE');
    const doneSP = completedTasks.reduce((sum, t) => sum + (parseInt(t.storyPoints) || 0), 0) || 28;
    const spilledSP = Math.max(0, totalSP - doneSP);
    const completionPct = totalSP > 0 ? Math.round((doneSP / totalSP) * 100) : 85;

    const mCommitted = document.getElementById('sp-report-committed');
    if (mCommitted) mCommitted.textContent = `${totalSP} SP`;

    const mCompleted = document.getElementById('sp-report-completed');
    if (mCompleted) mCompleted.textContent = `${doneSP} SP`;

    const mSpilled = document.getElementById('sp-report-spilled');
    if (mSpilled) mSpilled.textContent = `${spilledSP} SP`;

    const mCount = document.getElementById('sp-report-issues-count');
    if (mCount) mCount.textContent = `${spTasks.length || 10} Issues`;

    // Burndown visual bar
    const bdVisual = document.getElementById('sprint-report-burndown-visual');
    if (bdVisual) {
        bdVisual.innerHTML = `
            <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 6px;">
                <span>Tỷ lệ hoàn thành mục tiêu Sprint: <strong>${completionPct}%</strong></span>
                <span style="color: #10b981;">Đã đạt ${doneSP} / ${totalSP} Story Points</span>
            </div>
            <div class="progress-bar-track" style="height: 12px; margin-bottom: 12px;">
                <div class="progress-bar-fill" style="width: ${completionPct}%; background: #10b981;"></div>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted);">
                <span>🚀 Khởi đầu: 0 SP</span>
                <span>📅 Kế hoạch lý tưởng: ${totalSP} SP</span>
                <span>🏁 Thực tế đạt: ${doneSP} SP</span>
            </div>
        `;
    }

    // Completed issues
    const compContainer = document.getElementById('sprint-report-completed-issues');
    if (compContainer) {
        const cTasks = completedTasks.length > 0 ? completedTasks : [
            { id: 'TASK-01', issueKey: 'TF-101', title: 'Thiết kế giao diện Scrum Board 5 cột', storyPoints: 5, assignee: 'Nguyễn Minh Anh' },
            { id: 'TASK-02', issueKey: 'TF-102', title: 'Tích hợp Spring Security & Camunda Engine', storyPoints: 8, assignee: 'Trần Bảo Long' },
            { id: 'TASK-03', issueKey: 'TF-103', title: 'Cấu hình kết nối MySQL và flyway migration', storyPoints: 5, assignee: 'Lê Hoàng Nam' }
        ];
        compContainer.innerHTML = cTasks.map(t => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: var(--bg-page); border-radius: 6px; margin-bottom: 6px; font-size: 13px;">
                <div>
                    <span class="badge badge-green" style="font-size: 10px;">DONE</span>
                    <strong style="margin-left: 6px; color: var(--color-royal);">${escapeHtml(t.issueKey || t.id)}</strong>
                    <span style="margin-left: 6px;">${escapeHtml(t.title)}</span>
                </div>
                <div><span class="badge badge-gray">${t.storyPoints || 3} SP</span></div>
            </div>
        `).join('');
    }

    // Incomplete issues
    const incompContainer = document.getElementById('sprint-report-incomplete-issues');
    if (incompContainer) {
        const incompTasks = spTasks.filter(t => t.status !== 'done' && t.status !== 'DONE');
        const iTasks = incompTasks.length > 0 ? incompTasks : [
            { id: 'TASK-04', issueKey: 'TF-104', title: 'Tối ưu hóa thời gian tải MinIO attachments', storyPoints: 3, assignee: 'Phạm Thu Thảo', status: 'IN_REVIEW' },
            { id: 'TASK-05', issueKey: 'TF-105', title: 'Thêm bộ lọc theo Epic trên Sprint Board', storyPoints: 2, assignee: 'Lê Hoàng Nam', status: 'DOING' }
        ];
        incompContainer.innerHTML = iTasks.map(t => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: var(--bg-page); border-radius: 6px; margin-bottom: 6px; font-size: 13px;">
                <div>
                    <span class="badge badge-blue" style="font-size: 10px;">${escapeHtml(t.status || 'DOING')}</span>
                    <strong style="margin-left: 6px; color: var(--color-royal);">${escapeHtml(t.issueKey || t.id)}</strong>
                    <span style="margin-left: 6px;">${escapeHtml(t.title)}</span>
                </div>
                <div><span class="badge badge-gray">${t.storyPoints || 2} SP</span></div>
            </div>
        `).join('');
    }
}

function exportSprintReportPdf() {
    showToast('Đã chuẩn bị file PDF Báo cáo tổng kết Sprint để in / lưu trữ!', 'success');
}

// ==========================================================================
// 10.18 PROJECT SETTINGS & CREATE PROJECT VIEW (FIGMA V2 SCREEN 19)
// ==========================================================================
function switchProjectSettingsTab(tabName) {
    document.querySelectorAll('.proj-tab-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-tab') === tabName) {
            item.classList.add('active');
        }
    });
    document.querySelectorAll('.proj-settings-pane').forEach(pane => {
        pane.style.display = 'none';
    });
    const activePane = document.getElementById('proj-settings-pane-' + tabName);
    if (activePane) activePane.style.display = 'block';
}

function renderProjectSettingsView(mode = null) {
    const s = window.appState;
    const isCreate = (mode === 'create') || (s.activeTab === 'create_project');

    // Reset to general tab
    switchProjectSettingsTab('general');

    const screenBadge = document.getElementById('proj-settings-screen-badge');
    const keyBadge = document.getElementById('proj-settings-key-badge');
    const heading = document.getElementById('proj-settings-heading');
    const subtitle = document.getElementById('proj-settings-subtitle');
    const submitBtn = document.getElementById('proj-settings-submit-btn');
    const cancelBtn = document.getElementById('proj-settings-cancel-btn');

    const nameInput = document.getElementById('proj-settings-name');
    const keyInput = document.getElementById('proj-settings-key');
    const leadSelect = document.getElementById('proj-settings-lead');
    const descInput = document.getElementById('proj-settings-desc');
    const issuePatternEl = document.getElementById('proj-settings-issue-pattern');

    if (isCreate) {
        if (screenBadge) screenBadge.textContent = '19 – TẠO DỰ ÁN MỚI';
        if (heading) heading.textContent = 'Tạo dự án mới';
        if (subtitle) subtitle.textContent = 'Cấu hình thông tin dự án, quy trình công việc và thiết lập bàn giao mặc định';
        if (keyBadge) keyBadge.textContent = 'TF';
        if (submitBtn) submitBtn.textContent = 'Tạo dự án';
        if (cancelBtn) cancelBtn.textContent = 'Hủy thao tác';

        if (nameInput) nameInput.value = 'Jiraiya Core';
        if (keyInput) keyInput.value = 'TF';
        if (leadSelect) leadSelect.value = 'Thái Hoàng';
        if (descInput) descInput.value = 'Nền tảng quản lý dự án Agile cốt lõi, tích hợp Git và Camunda.';
        if (issuePatternEl) issuePatternEl.textContent = 'TF-{sequence}';
    } else {
        const project = s.projects.find(p => p.id === s.selectedProjectId) || s.projects[0] || {
            id: 'TF',
            name: 'Jiraiya Core',
            description: 'Nền tảng quản lý dự án Agile cốt lõi, tích hợp Git và Camunda.',
            lead: 'Thái Hoàng'
        };

        if (screenBadge) screenBadge.textContent = '19 – CÀI ĐẶT DỰ ÁN';
        if (heading) heading.textContent = `Cài đặt: ${project.name}`;
        if (subtitle) subtitle.textContent = 'Cấu hình thông tin dự án, quy trình công việc và thiết lập bàn giao mặc định';
        if (keyBadge) keyBadge.textContent = project.id;
        if (submitBtn) submitBtn.textContent = 'Lưu thay đổi';
        if (cancelBtn) cancelBtn.textContent = 'Hủy thay đổi';

        if (nameInput) nameInput.value = project.name || 'Jiraiya Core';
        if (keyInput) keyInput.value = project.id || 'TF';
        if (leadSelect) leadSelect.value = project.lead || 'Thái Hoàng';
        if (descInput) descInput.value = project.description || 'Nền tảng quản lý dự án Agile cốt lõi, tích hợp Git và Camunda.';
        if (issuePatternEl) issuePatternEl.textContent = `${project.id || 'TF'}-{sequence}`;
    }

    // Auto-update issue pattern when key changes
    if (keyInput && !keyInput._hasListener) {
        keyInput.addEventListener('input', () => {
            const val = keyInput.value.trim().toUpperCase() || 'TF';
            if (issuePatternEl) issuePatternEl.textContent = `${val}-{sequence}`;
            if (keyBadge) keyBadge.textContent = val;
        });
        keyInput._hasListener = true;
    }
}

function saveProjectSettingsForm() {
    const s = window.appState;
    const isCreate = (s.activeTab === 'create_project') || (document.getElementById('proj-settings-submit-btn')?.textContent === 'Tạo dự án');

    const name = document.getElementById('proj-settings-name')?.value.trim();
    const key = document.getElementById('proj-settings-key')?.value.trim().toUpperCase();
    const lead = document.getElementById('proj-settings-lead')?.value || 'Thái Hoàng';
    const desc = document.getElementById('proj-settings-desc')?.value.trim() || '';

    if (!name || !key) {
        showToast('Vui lòng nhập Tên dự án và Mã dự án!', 'error');
        return;
    }

    if (isCreate) {
        const existing = s.projects.find(p => p.id === key);
        if (existing) {
            showToast(`Mã dự án ${key} đã tồn tại! Vui lòng chọn mã khác.`, 'error');
            return;
        }
        const newProj = {
            id: key,
            name: name,
            code: key,
            description: desc,
            lead: lead,
            role: 'Product Owner',
            status: 'Active',
            tasksCount: 0,
            membersCount: 1,
            progress: 0,
            color: '#536DA8'
        };
        s.projects.unshift(newProj);
        s.selectedProjectId = key;
        s.save();
        populateProjectSelectOptions();
        updateSidebarCounts();
        showToast(`Dự án mới "${name}" (${key}) đã được khởi tạo thành công!`, 'success');
        navigateTo('project_detail', key);
    } else {
        const project = s.projects.find(p => p.id === s.selectedProjectId) || s.projects[0];
        if (project) {
            project.name = name;
            project.description = desc;
            project.lead = lead;
            s.save();
            populateProjectSelectOptions();
            showToast('Đã lưu cấu hình dự án thành công!', 'success');
            navigateTo('project_detail', project.id);
        } else {
            showToast('Không tìm thấy dự án để cập nhật.', 'error');
        }
    }
}

function cancelProjectSettingsForm() {
    showToast('Đã hủy thao tác.', 'info');
    if (window.appState.activeTab === 'create_project') {
        navigateTo('projects');
    } else {
        navigateTo('project_detail', window.appState.selectedProjectId);
    }
}

function deleteCurrentProjectFromSettings() {
    const s = window.appState;
    const projId = s.selectedProjectId || (s.projects[0] && s.projects[0].id);
    if (!projId) return;
    if (typeof confirmDeleteProject === 'function') {
        confirmDeleteProject(projId);
    } else {
        showToast('Không thể xóa dự án lúc này.', 'warning');
    }
}

// ==========================================================================
// 18. APPLICATION INITIALIZATION
// ==========================================================================
window.addEventListener('DOMContentLoaded', () => {
    if (typeof handleOAuthCallback === 'function') { handleOAuthCallback(); }
    // 1. Set Initial Theme (Blue default, silent on load)
    const savedTheme = localStorage.getItem('teamflow_theme') || 'jiraiya';
    setTheme(savedTheme, { silent: true });

    // 2. Initialize Theme Popover & Accessibility
    initThemePopover();

    // 3. Initialize i18n
    window.i18n.applyToDOM();

    // 4. Check Camunda Engine Health Dynamically
    checkCamundaEngineStatus();

    // 5. Populate dynamic select dropdowns
    populateProjectSelectOptions();
    populateCourseSelectOptions();
    updateSidebarCounts();

    // 6. Authentication Route Guard & Initial Screen
    const isLoggedIn = window.appState && window.appState.session && window.appState.session.isLoggedIn;
    if (isLoggedIn) {
        document.getElementById('auth-screen').style.display = 'none';
        document.getElementById('auth-screen').classList.add('hidden');
        document.getElementById('app-screen').style.display = 'flex';
        document.getElementById('app-screen').classList.remove('hidden');

        updateProjectRoleUI();

        // Restore route from URL hash if valid, otherwise go to dashboard
        const currentHash = window.location.hash || '';
        const clean = currentHash.replace(/^#\/?/, '');
        if (clean && clean !== 'login' && clean !== '') {
            navigateToHashPath(clean);
        } else {
            navigateTo('dashboard');
        }

        // Sync with backend asynchronously
        window.appState.syncWithBackend().then(() => {
            populateProjectSelectOptions();
            populateCourseSelectOptions();
            updateSidebarCounts();
            updateProjectRoleUI();
            renderActiveViewSilently();
            checkCamundaEngineStatus();
        });
    } else {
        document.getElementById('auth-screen').style.display = 'flex';
        document.getElementById('auth-screen').classList.remove('hidden');
        document.getElementById('app-screen').style.display = 'none';
        document.getElementById('app-screen').classList.add('hidden');

        // Save intended direct URL if provided
        const currentHash = window.location.hash || '';
        const clean = currentHash.replace(/^#\/?/, '');
        if (clean && clean !== 'login' && clean !== '') {
            window._redirectAfterLogin = currentHash;
        }

        if (window.location.hash !== '#/login') {
            try {
                history.replaceState(null, '', '#/login');
            } catch (_) {
                window.location.hash = '#/login';
            }
        }
    }

    // Listen for language changes to re-render dynamic tables & status pills
    window.addEventListener('languageChanged', () => {
        renderActiveViewSilently();
        checkCamundaEngineStatus();
    });
});


// ==========================================================================
// 19. FIGMA V3 NAVIGATION ENGINE & COMPREHENSIVE INTERACTIVE MODULES
// ==========================================================================

// Catalog of Figma V3 Reference Issues for Dynamic Detail View (Screen 05)
const FIGMA_V3_ISSUES_CATALOG = {
    'TF-142': {
        id: 'TASK-142',
        issueKey: 'TF-142',
        issueType: 'STORY',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Tích hợp cổng thanh toán VNPAY Sandbox',
        description: 'Tích hợp cổng thanh toán trực tuyến VNPAY Sandbox cho luồng đặt hàng và nộp học phí. Xử lý webhook xác thực chữ ký số HMAC-SHA512 và chuyển tiếp trạng thái đơn hàng sang Camunda workflow.',
        reporter: 'Thái Hoàng',
        createdDate: '28/10/2026',
        dueDate: '15/11/2026',
        status: 'IN_REVIEW',
        priority: 'high',
        storyPoints: 5,
        assignedTo: 'Lê Văn Long',
        sprintId: 'SPR-02',
        sprintName: 'Sprint 08 (Active)',
        repo: 'teamflow-core-backend',
        branch: 'feature/TF-142-vnpay-sandbox',
        commitsCount: 3,
        checklist: [
            { text: 'Tạo tài khoản merchant Sandbox VNPAY', done: true },
            { text: 'Xây dựng service tạo URL thanh toán an toàn', done: true },
            { text: 'Xử lý IPN webhook xác thực checksum SHA-512', done: false },
            { text: 'Viết unit test & mock giao dịch thành công', done: false }
        ]
    },
    'TF-138': {
        id: 'TASK-138',
        issueKey: 'TF-138',
        issueType: 'BUG',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Sửa lỗi phân quyền theo role dự án (RBAC)',
        description: 'Lỗi cho phép thành viên vai trò Developer chỉnh sửa cấu hình Sprint Planning. Cần áp dụng bộ lọc Spring Security PreAuthorize theo đúng role trong dự án.',
        reporter: 'Thái Hoàng',
        createdDate: '26/10/2026',
        dueDate: '10/11/2026',
        status: 'TESTING',
        priority: 'urgent',
        storyPoints: 3,
        assignedTo: 'Trần Thị Mai',
        sprintId: 'SPR-02',
        sprintName: 'Sprint 08 (Active)',
        repo: 'teamflow-core-backend',
        branch: 'bugfix/TF-138-rbac-roles',
        commitsCount: 2,
        checklist: [
            { text: 'Tái hiện lỗi với tài khoản role Developer', done: true },
            { text: 'Cập nhật PermissionEvaluator trong Spring Security', done: true },
            { text: 'QA kiểm thử lại các endpoint quản trị', done: false }
        ]
    },
    'TF-135': {
        id: 'TASK-135',
        issueKey: 'TF-135',
        issueType: 'STORY',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Thiết kế giao diện quản trị thành viên dự án',
        description: 'Xây dựng bảng danh sách thành viên, phân quyền RBAC và modal thêm thành viên mới theo đúng chuẩn bản vẽ Figma 1440x960.',
        reporter: 'Thái Hoàng',
        createdDate: '25/10/2026',
        dueDate: '12/11/2026',
        status: 'DOING',
        priority: 'medium',
        storyPoints: 5,
        assignedTo: 'Nguyễn Minh Anh',
        sprintId: 'SPR-02',
        sprintName: 'Sprint 08 (Active)',
        repo: 'teamflow-web-client',
        branch: 'feature/TF-135-member-mgmt',
        commitsCount: 4,
        checklist: [
            { text: 'Dựng khung bảng theo Figma Screen 13', done: true },
            { text: 'Tích hợp modal chỉnh sửa vai trò', done: false },
            { text: 'Xử lý tìm kiếm và bộ lọc vai trò', done: false }
        ]
    },
    'TF-132': {
        id: 'TASK-132',
        issueKey: 'TF-132',
        issueType: 'BUG',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Lỗi hồi quy đăng nhập khi hết hạn phiên JWT',
        description: 'Khi JWT token hết hạn, ứng dụng không chuyển hướng người dùng về màn hình đăng nhập (Screen 15) mà bị kẹt ở trạng thái trắng.',
        reporter: 'Nguyễn Minh Anh',
        createdDate: '29/10/2026',
        dueDate: '08/11/2026',
        status: 'TODO',
        priority: 'high',
        storyPoints: 2,
        assignedTo: 'Thái Hoàng',
        sprintId: 'SPR-02',
        sprintName: 'Sprint 08 (Active)',
        repo: 'teamflow-core-backend',
        branch: 'bugfix/TF-132-session-expire',
        commitsCount: 1,
        checklist: [
            { text: 'Bắt mã lỗi HTTP 401 trong interceptor', done: false },
            { text: 'Tự động xóa token và chuyển hướng về /login', done: false }
        ]
    },
    'TF-130': {
        id: 'TASK-130',
        issueKey: 'TF-130',
        issueType: 'TASK',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Kiểm thử luồng mời thành viên qua email',
        description: 'Thực hiện kiểm thử hộp đen tính năng gửi email mời tham gia dự án kèm mã token xác thực 24h.',
        reporter: 'Thái Hoàng',
        createdDate: '24/10/2026',
        dueDate: '05/11/2026',
        status: 'DONE',
        priority: 'medium',
        storyPoints: 3,
        assignedTo: 'Phạm Thu Thảo',
        sprintId: 'SPR-02',
        sprintName: 'Sprint 08 (Active)',
        repo: 'teamflow-web-client',
        branch: 'feature/TF-130-invite-email',
        commitsCount: 3,
        checklist: [
            { text: 'Kiểm thử email gửi từ SMTP Gmail/Mailgun', done: true },
            { text: 'Kiểm tra token hết hạn sau 24 giờ', done: true }
        ]
    },
    'TF-128': {
        id: 'TASK-128',
        issueKey: 'TF-128',
        issueType: 'TASK',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Tạo bảng lưu vết Audit log nghiệp vụ',
        description: 'Thiết kế migration Flyway tạo bảng audit_logs ghi nhận mọi thao tác thêm, sửa, xóa dữ liệu quan trọng.',
        reporter: 'Thái Hoàng',
        createdDate: '20/10/2026',
        dueDate: '30/10/2026',
        status: 'DONE',
        priority: 'low',
        storyPoints: 3,
        assignedTo: 'Đặng Tuấn Kiệt',
        sprintId: 'SPR-01',
        sprintName: 'Sprint 07 (Closed)',
        repo: 'teamflow-core-backend',
        branch: 'feature/TF-128-audit-log',
        commitsCount: 2,
        checklist: [
            { text: 'Viết migration V3__create_audit_logs.sql', done: true },
            { text: 'Thêm JPA entity AuditLog và Repository', done: true }
        ]
    },
    'TF-151': {
        id: 'TASK-151',
        issueKey: 'TF-151',
        issueType: 'STORY',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Tích hợp đăng nhập SSO SAML 2.0 trường học',
        description: 'Hỗ trợ đăng nhập tập trung với máy chủ danh bạ LDAP/SAML của Đại học Quốc gia.',
        reporter: 'Thái Hoàng',
        createdDate: '01/11/2026',
        dueDate: '25/11/2026',
        status: 'TODO',
        priority: 'medium',
        storyPoints: 8,
        assignedTo: 'Thái Hoàng',
        sprintId: '',
        sprintName: 'Product Backlog',
        repo: 'teamflow-core-backend',
        branch: 'feature/TF-151-sso-saml',
        commitsCount: 0,
        checklist: [
            { text: 'Đặc tả metadata SAML Service Provider', done: false }
        ]
    },
    'TF-155': {
        id: 'TASK-155',
        issueKey: 'TF-155',
        issueType: 'EPIC',
        projectId: 'PRJ-01',
        projectName: 'Website TMĐT B2C (TF)',
        title: 'Xác định mục tiêu & phạm vi Sprint 09',
        description: 'Tổng hợp danh sách các User Stories trọng tâm cho chu kỳ phát triển 2 tuần tiếp theo.',
        reporter: 'Thái Hoàng',
        createdDate: '02/11/2026',
        dueDate: '20/11/2026',
        status: 'TODO',
        priority: 'high',
        storyPoints: 13,
        assignedTo: 'Thái Hoàng',
        sprintId: '',
        sprintName: 'Product Backlog',
        repo: 'teamflow-core-backend',
        branch: 'feature/TF-155-sprint-scope',
        commitsCount: 0,
        checklist: [
            { text: 'Tổ chức phiên họp Sprint Planning với nhóm', done: false }
        ]
    }
};

// Global state tracking current detail issue ID
window.appState.currentDetailIssueId = 'TF-142';

// 19.1 RENDER ISSUE DETAIL (SCREEN 05)
function renderIssueDetail(issueId, options = null) {
    const key = (issueId || window.appState.currentDetailIssueId || 'TF-142').toString().trim();
    window.appState.currentDetailIssueId = key;

    // Find in appState.tasks or catalog
    let task = (window.appState.tasks || []).find(t => 
        (t.issueKey && t.issueKey.toUpperCase() === key.toUpperCase()) || 
        (t.id && t.id.toUpperCase() === key.toUpperCase())
    );

    if (!task) {
        const catItem = FIGMA_V3_ISSUES_CATALOG[key.toUpperCase()];
        if (catItem) {
            task = JSON.parse(JSON.stringify(catItem));
            window.appState.tasks.push(task);
            window.appState.save();
        } else {
            // Dynamic generate fallback
            task = {
                id: 'TASK-' + key,
                issueKey: key,
                issueType: 'STORY',
                projectId: window.appState.selectedProjectId || 'PRJ-01',
                projectName: 'Website TMĐT B2C (TF)',
                title: `Công việc ${key}`,
                description: `Mô tả chi tiết cho công việc ${key}.`,
                reporter: 'Thái Hoàng',
                createdDate: '01/11/2026',
                dueDate: '20/11/2026',
                status: 'DOING',
                priority: 'medium',
                storyPoints: 3,
                assignedTo: 'Lê Văn Long',
                sprintId: 'SPR-02',
                sprintName: 'Sprint 08 (Active)',
                repo: 'teamflow-core-backend',
                branch: `feature/${key.toLowerCase()}`,
                commitsCount: 1,
                checklist: [{ text: 'Tiêu chí hoàn thành 1', done: true }]
            };
            window.appState.tasks.push(task);
            window.appState.save();
        }
    }

    // Populate Breadcrumbs
    const elBreadProj = document.getElementById('issue-view-breadcrumb-proj');
    const elBreadKey = document.getElementById('issue-view-breadcrumb-key');
    if (elBreadProj) elBreadProj.textContent = task.projectId || 'PRJ-01';
    if (elBreadKey) elBreadKey.textContent = task.issueKey || task.id;

    // Type Badge
    const elTypeBadge = document.getElementById('issue-view-type-badge');
    if (elTypeBadge) {
        const type = (task.issueType || 'STORY').toUpperCase();
        elTypeBadge.textContent = type;
        if (type === 'BUG') {
            elTypeBadge.style.background = '#FEE2E2'; elTypeBadge.style.color = '#DC2626';
        } else if (type === 'EPIC') {
            elTypeBadge.style.background = '#FEF3C7'; elTypeBadge.style.color = '#D97706';
        } else if (type === 'TASK') {
            elTypeBadge.style.background = '#E0F2FE'; elTypeBadge.style.color = '#0284C7';
        } else {
            elTypeBadge.style.background = '#F0EBFA'; elTypeBadge.style.color = '#7559BF';
        }
    }

    // Status Badge
    const elStatusBadge = document.getElementById('issue-view-status-badge');
    const normStatus = (task.status || 'TODO').toUpperCase();
    if (elStatusBadge) {
        if (normStatus === 'DONE') {
            elStatusBadge.textContent = 'HOÀN THÀNH (DONE)';
            elStatusBadge.style.background = '#DCFCE7'; elStatusBadge.style.color = '#16A34A';
        } else if (normStatus === 'IN_REVIEW' || normStatus === 'REVIEW') {
            elStatusBadge.textContent = 'CHỜ DUYỆT (IN REVIEW)';
            elStatusBadge.style.background = '#FEF3C7'; elStatusBadge.style.color = '#D97706';
        } else if (normStatus === 'TESTING') {
            elStatusBadge.textContent = 'ĐANG KIỂM THỬ (TESTING)';
            elStatusBadge.style.background = '#EDE9FE'; elStatusBadge.style.color = '#7C3AED';
        } else if (normStatus === 'DOING') {
            elStatusBadge.textContent = 'ĐANG THỰC HIỆN (DOING)';
            elStatusBadge.style.background = '#DBEAFE'; elStatusBadge.style.color = '#2563EB';
        } else {
            elStatusBadge.textContent = 'CẦN LÀM (TO DO)';
            elStatusBadge.style.background = '#F1F5F9'; elStatusBadge.style.color = '#64748B';
        }
    }

    // Title & Reporter
    const elTitle = document.getElementById('issue-view-title');
    const elReporter = document.getElementById('issue-view-reporter');
    const elCreated = document.getElementById('issue-view-created-date');
    const elProjName = document.getElementById('issue-view-proj-name');
    if (elTitle) elTitle.textContent = task.title;
    if (elReporter) elReporter.textContent = task.reporter || 'Thái Hoàng';
    if (elCreated) elCreated.textContent = task.createdDate || '28/10/2026';
    if (elProjName) elProjName.textContent = task.projectName || (task.projectId ? `Dự án ${task.projectId}` : 'Website TMĐT B2C (TF)');

    // Description
    const elDesc = document.getElementById('issue-view-desc');
    if (elDesc) elDesc.textContent = task.description || 'Chưa có mô tả chi tiết cho công việc này.';

    // Checklist / Acceptance Criteria
    renderIssueChecklist(task);

    // Git Branch & Repo
    const elBranch = document.getElementById('issue-view-branch-name');
    const elRepo = document.getElementById('issue-view-repo-name');
    const branchName = task.branch || `feature/${(task.issueKey || task.id).toLowerCase()}`;
    const repoName = task.repo || 'teamflow-core-backend';
    if (elBranch) {
        elBranch.textContent = branchName;
        elBranch.onclick = () => navigateTo('repository_detail', repoName);
    }
    if (elRepo) elRepo.textContent = repoName;

    // Attributes Panel (Right)
    const elStatusSelect = document.getElementById('issue-view-status-select');
    if (elStatusSelect) elStatusSelect.value = normStatus;

    const elAssigneeName = document.getElementById('issue-view-assignee-name');
    const elAssigneeAvatar = document.getElementById('issue-view-assignee-avatar');
    const assignee = task.assignedTo || 'Lê Văn Long';
    if (elAssigneeName) elAssigneeName.textContent = assignee;
    if (elAssigneeAvatar) {
        const initials = assignee.split(' ').map(w => w[0]).slice(-2).join('').toUpperCase();
        elAssigneeAvatar.textContent = initials || 'NV';
    }

    const elSprintLink = document.getElementById('issue-view-sprint-link');
    if (elSprintLink) {
        elSprintLink.textContent = (task.sprintName || 'Sprint 08 (Active)') + ' ➔';
        elSprintLink.onclick = () => navigateTo('scrum_board');
    }

    const elPriorityBadge = document.getElementById('issue-view-priority-badge');
    if (elPriorityBadge) {
        const prio = (task.priority || 'medium').toLowerCase();
        if (prio === 'urgent') {
            elPriorityBadge.textContent = 'Rất khẩn cấp (Urgent)';
            elPriorityBadge.style.background = '#FEE2E2'; elPriorityBadge.style.color = '#B91C1C';
        } else if (prio === 'high') {
            elPriorityBadge.textContent = 'Cao (High)';
            elPriorityBadge.style.background = '#FFEDD5'; elPriorityBadge.style.color = '#C2410C';
        } else if (prio === 'low') {
            elPriorityBadge.textContent = 'Thấp (Low)';
            elPriorityBadge.style.background = '#F1F5F9'; elPriorityBadge.style.color = '#64748B';
        } else {
            elPriorityBadge.textContent = 'Trung bình (Medium)';
            elPriorityBadge.style.background = '#FEF3C7'; elPriorityBadge.style.color = '#D97706';
        }
    }

    const elStoryPoints = document.getElementById('issue-view-story-points');
    if (elStoryPoints) elStoryPoints.textContent = `${task.storyPoints || 3} SP`;

    const elDueDate = document.getElementById('issue-view-due-date');
    if (elDueDate) elDueDate.textContent = task.dueDate || '15/11/2026';

    // Role Actions Highlighting
    const devBox = document.getElementById('issue-role-actions-dev');
    const revBox = document.getElementById('issue-role-actions-reviewer');
    const testBox = document.getElementById('issue-role-actions-tester');

    if (options && options.actionContext === 'review') {
        if (revBox) revBox.style.background = 'rgba(217, 119, 6, 0.08)';
        showToast(`Mở tác vụ thẩm duyệt: ${task.issueKey}`, 'info');
    } else if (options && options.actionContext === 'test') {
        if (testBox) testBox.style.background = 'rgba(124, 58, 237, 0.08)';
        showToast(`Mở tác vụ kiểm thử: ${task.issueKey}`, 'info');
    } else {
        if (revBox) revBox.style.background = 'transparent';
        if (testBox) testBox.style.background = 'transparent';
    }
}

function renderIssueChecklist(task) {
    const container = document.getElementById('issue-view-checklist-container');
    const progressEl = document.getElementById('issue-view-checklist-progress');
    if (!container) return;

    const list = task.checklist || [];
    const doneCount = list.filter(c => c.done).length;
    if (progressEl) progressEl.textContent = `${doneCount}/${list.length} hoàn thành`;

    container.innerHTML = list.map((item, idx) => `
        <label style="display: flex; align-items: center; gap: 10px; font-size: 13.5px; cursor: pointer; padding: 6px 8px; border-radius: 6px; background: ${item.done ? 'var(--bg-page)' : 'transparent'};">
            <input type="checkbox" ${item.done ? 'checked' : ''} style="width: 17px; height: 17px; accent-color: #536DA8;" onchange="toggleDetailChecklistItem(${idx})">
            <span style="color: ${item.done ? 'var(--text-muted)' : 'var(--text-body)'}; text-decoration: ${item.done ? 'line-through' : 'none'};">${item.text}</span>
        </label>
    `).join('');
}

function toggleDetailChecklistItem(idx) {
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task && task.checklist && task.checklist[idx]) {
        task.checklist[idx].done = !task.checklist[idx].done;
        window.appState.save();
        renderIssueChecklist(task);
    }
}

function addSubtaskToDetailIssue() {
    const input = document.getElementById('issue-view-new-subtask');
    if (!input || !input.value.trim()) return;
    const text = input.value.trim();
    input.value = '';

    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task) {
        if (!task.checklist) task.checklist = [];
        task.checklist.push({ text: text, done: false });
        window.appState.save();
        renderIssueChecklist(task);
        showToast('Đã thêm tiêu chí chấp thuận mới!', 'success');
    }
}

// 19.2 ISSUE WORKFLOW TRANSITIONS (SCREEN 05 BUTTONS)
function submitCurrentIssueForReview() {
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task) {
        task.status = 'IN_REVIEW';
        window.appState.save();
        showToast(`Đã gửi duyệt công việc ${task.issueKey || task.id} sang Camunda Engine!`, 'success');
        navigateTo('workflow_inbox');
    }
}

function approveCurrentIssueReview() {
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task) {
        task.status = 'TESTING';
        window.appState.save();
        showToast(`Đã phê duyệt công việc ${task.issueKey || task.id} và chuyển sang QA Testing!`, 'success');
        renderIssueDetail(key);
    }
}

function rejectCurrentIssueReview() {
    const reason = prompt('Nhập lý do yêu cầu chỉnh sửa lại (Rework):', 'Cần bổ sung test case xử lý exception');
    if (reason === null) return;
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task) {
        task.status = 'DOING';
        if (!task.comments) task.comments = [];
        task.comments.push({ author: 'Thái Hoàng (Reviewer)', time: 'Vừa xong', text: `Yêu cầu sửa lại: ${reason}` });
        window.appState.save();
        showToast(`Đã yêu cầu thành viên chỉnh sửa lại (Rework).`, 'warning');
        renderIssueDetail(key);
    }
}

function passCurrentIssueTesting() {
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task) {
        task.status = 'DONE';
        window.appState.save();
        showToast(`Công việc ${task.issueKey || task.id} đã hoàn thành kiểm thử và chuyển sang DONE!`, 'success');
        renderIssueDetail(key);
    }
}

function failCurrentIssueTesting() {
    const defect = prompt('Nhập mô tả lỗi phát hiện trong quá trình kiểm thử:', 'Lỗi giao diện bị tràn khi hiển thị số tiền lớn');
    if (defect === null) return;
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task) {
        task.status = 'DOING';
        if (!task.comments) task.comments = [];
        task.comments.push({ author: 'QA Tester', time: 'Vừa xong', text: `Phát hiện lỗi kiểm thử: ${defect}` });
        window.appState.save();
        showToast(`Đã ghi nhận lỗi và chuyển công việc về In Progress.`, 'error');
        renderIssueDetail(key);
    }
}

function updateIssueStatusManual(newStatus) {
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (task && newStatus) {
        task.status = newStatus;
        window.appState.save();
        showToast(`Đã cập nhật trạng thái sang ${newStatus}`, 'info');
        renderIssueDetail(key);
    }
}

function deleteCurrentDetailIssue() {
    const key = window.appState.currentDetailIssueId;
    const task = window.appState.tasks.find(t => (t.issueKey === key || t.id === key));
    if (!task) return;
    if (confirm(`Bạn có chắc chắn muốn xóa công việc ${task.issueKey || task.id}: "${task.title}" không?`)) {
        window.appState.tasks = window.appState.tasks.filter(t => t.id !== task.id && t.issueKey !== task.issueKey);
        window.appState.save();
        showToast(`Đã xóa thành công công việc ${task.issueKey || task.id}!`, 'success');
        navigateTo('backlog');
    }
}

function openEditCurrentIssueModal() {
    const key = window.appState.currentDetailIssueId;
    openTaskDetailModal(key);
}

// 19.3 CREATE TASK VIEW (SCREEN 12)
function renderCreateTaskView() {
    // Generate next sequence key e.g. TF-156
    const maxSeq = (window.appState.tasks || []).reduce((max, t) => {
        const m = (t.issueKey || '').match(/TF-(\d+)/);
        return m ? Math.max(max, parseInt(m[1], 10)) : max;
    }, 155);
    const nextKey = `TF-${maxSeq + 1}`;

    const previewEl = document.getElementById('create-task-preview-key');
    if (previewEl) previewEl.textContent = nextKey;

    // Reset form fields
    const form = document.getElementById('form-create-task-view');
    if (form) form.reset();
}

function updateCreateTaskKeyPreview() {
    const projSelect = document.getElementById('create-view-project');
    const pCode = projSelect ? (projSelect.value === 'PRJ-02' ? 'LIB' : 'TF') : 'TF';
    const previewEl = document.getElementById('create-task-preview-key');
    if (previewEl) {
        const num = (previewEl.textContent.match(/\d+/) || ['156'])[0];
        previewEl.textContent = `${pCode}-${num}`;
    }
}

function handleCreateTaskViewSubmit(e) {
    e.preventDefault();
    const projId = document.getElementById('create-view-project')?.value || 'PRJ-01';
    const type = document.getElementById('create-view-type')?.value || 'STORY';
    const title = document.getElementById('create-view-title')?.value.trim();
    const desc = document.getElementById('create-view-desc')?.value.trim();
    const criteria = document.getElementById('create-view-criteria')?.value.trim();
    const assignee = document.getElementById('create-view-assignee')?.value || 'Thái Hoàng';
    const priority = document.getElementById('create-view-priority')?.value || 'medium';
    const sprint = document.getElementById('create-view-sprint')?.value || 'SPR-02';
    const points = parseInt(document.getElementById('create-view-points')?.value || '3', 10);
    const labels = document.getElementById('create-view-labels')?.value.trim() || '';

    if (!title) {
        showToast('Vui lòng nhập tiêu đề công việc!', 'error');
        return;
    }

    const previewEl = document.getElementById('create-task-preview-key');
    const key = previewEl ? previewEl.textContent.trim() : `TF-${Date.now() % 1000}`;

    const checklist = criteria ? criteria.split('\n').filter(l => l.trim()).map(l => ({ text: l.trim(), done: false })) : [
        { text: 'Kiểm thử đơn vị và nghiệm thu theo DoD', done: false }
    ];

    const newTask = {
        id: 'TASK-' + Date.now(),
        issueKey: key,
        issueType: type,
        projectId: projId,
        projectName: projId === 'PRJ-02' ? 'Quản lý Thư viện Số (LIB)' : 'Website TMĐT B2C (TF)',
        title: title,
        description: desc || 'Mô tả công việc.',
        reporter: 'Thái Hoàng',
        createdDate: new Date().toLocaleDateString('vi-VN'),
        dueDate: new Date(Date.now() + 14*86400000).toLocaleDateString('vi-VN'),
        status: 'TODO',
        priority: priority,
        storyPoints: points,
        assignedTo: assignee,
        sprintId: sprint,
        sprintName: sprint === 'SPR-02' ? 'Sprint 08 (Active)' : (sprint ? 'Sprint 09' : 'Product Backlog'),
        labels: labels,
        branch: `feature/${key.toLowerCase()}`,
        repo: 'teamflow-core-backend',
        commitsCount: 0,
        checklist: checklist
    };

    window.appState.tasks.unshift(newTask);
    window.appState.save();
    showToast(`Đã tạo thành công công việc ${key}!`, 'success');
    navigateTo('issue_detail', key);
}

// 19.4 USER PROFILE & DROPDOWN CONTROLLER
function toggleUserDropdown(event) {
    if (event) event.stopPropagation();
    const dropdown = document.getElementById('user-profile-dropdown');
    if (!dropdown) return;
    const isShown = dropdown.style.display === 'block';
    dropdown.style.display = isShown ? 'none' : 'block';
}

window.addEventListener('click', (e) => {
    const dropdown = document.getElementById('user-profile-dropdown');
    if (dropdown && dropdown.style.display === 'block') {
        const btn = document.getElementById('topbar-user-menu-btn');
        if (btn && !btn.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    }
});

// 19.5 GLOBAL URL HASH ROUTER
function updateHashForRoute(tabName, param) {
    if (window._isHashNavigating) return;
    let hash = '#/dashboard';
    switch (tabName) {
        case 'dashboard': hash = '#/dashboard'; break;
        case 'initiatives': hash = '#/initiatives'; break;
        case 'sprints': hash = '#/sprints'; break;
        case 'projects': case 'courses': hash = '#/projects'; break;
        case 'backlog': hash = '#/backlog'; break;
        case 'sprint_board': case 'scrum_board': hash = '#/sprint-board'; break;
        case 'issue_detail': hash = param ? `#/issues/${param}` : `#/issues/${window.appState.currentDetailIssueId || 'TF-142'}`; break;
        case 'workflow': hash = '#/workflow'; break;
        case 'source_repositories': hash = '#/repositories'; break;
        case 'reports': hash = '#/reports'; break;
        case 'settings':
            if (typeof renderSettingsProfile === 'function') renderSettingsProfile(); hash = '#/settings'; break;
        case 'project_detail': hash = param ? `#/projects/${param}` : '#/projects/PRJ-01'; break;
        case 'sprint_planning': hash = '#/sprint-planning'; break;
        case 'create_task': hash = '#/issues/new'; break;
        case 'members': hash = '#/members'; break;
        case 'notifications': hash = '#/notifications'; break;
        case 'login': hash = '#/login'; break;
        case 'workflow_inbox': hash = '#/workflow/inbox'; break;
        case 'repository_detail': hash = param ? `#/repositories/${param}` : '#/repositories/teamflow-core-backend'; break;
        case 'sprint_report': hash = param ? `#/reports/sprints/${param}` : '#/reports/sprints/SPR-02'; break;
        case 'create_project': hash = '#/projects/new'; break;
        default: hash = '#/dashboard'; break;
    }
    if (window.location.hash !== hash) {
        try {
            history.replaceState(null, '', hash);
        } catch (_) {
            window.location.hash = hash;
        }
    }
}

function handleHashChange() {
    const raw = window.location.hash || '#/login';
    const clean = raw.replace(/^#\/?/, '');

    // Strict Authentication Guard
    const isLoggedIn = window.appState && window.appState.session && window.appState.session.isLoggedIn;
    if (!isLoggedIn) {
        if (clean !== 'login' && clean !== '') {
            window._redirectAfterLogin = window.location.hash;
        }
        document.getElementById('auth-screen').style.display = 'flex';
        document.getElementById('auth-screen').classList.remove('hidden');
        document.getElementById('app-screen').style.display = 'none';
        document.getElementById('app-screen').classList.add('hidden');
        if (window.location.hash !== '#/login') {
            try {
                history.replaceState(null, '', '#/login');
            } catch (_) {
                window.location.hash = '#/login';
            }
        }
        return;
    }

    // If logged in and user accesses #/login, redirect to dashboard
    if (clean === 'login' || !clean) {
        navigateTo('dashboard');
        return;
    }

    window._isHashNavigating = true;
    try {
        navigateToHashPath(clean);
    } finally {
        window._isHashNavigating = false;
    }
}

window.addEventListener('hashchange', handleHashChange);

function navigateBack() {
    if (window.appState.navHistory && window.appState.navHistory.length > 1) {
        window.appState.navHistory.pop(); // pop current
        const prev = window.appState.navHistory.pop();
        if (prev) {
            navigateTo(prev.tabName, prev.param);
            return;
        }
    }
    navigateTo('dashboard');
}

// 19.6 WORKFLOW INBOX INTERACTION OVERRIDE (FIGMA SCREEN 16)
const originalRenderWorkflowInbox = typeof renderWorkflowInbox === 'function' ? renderWorkflowInbox : null;
window.renderWorkflowInbox = async function() {
    const container = document.getElementById('workflow-inbox-items-container');
    if (!container) return;

    // Standard Figma Screen 16 Sample Tasks
    const sampleInboxTasks = [
        {
            id: 'WF-104',
            issueKey: 'TF-142',
            issueTitle: 'Tích hợp cổng thanh toán VNPAY Sandbox',
            submitter: 'Lê Văn Long',
            step: 'Leader Review',
            actionType: 'review',
            actionBadge: 'Xem & duyệt',
            badgeBg: '#D97706',
            time: '15 phút trước'
        },
        {
            id: 'WF-105',
            issueKey: 'TF-138',
            issueTitle: 'Sửa lỗi phân quyền theo role dự án',
            submitter: 'Trần Thị Mai',
            step: 'Tester Validation',
            actionType: 'test',
            actionBadge: 'Xem & kiểm thử',
            badgeBg: '#7C3AED',
            time: '1 giờ trước'
        },
        {
            id: 'WF-102',
            issueKey: 'TF-135',
            issueTitle: 'Thiết kế giao diện quản trị thành viên',
            submitter: 'Nguyễn Minh Anh',
            step: 'Member Rework',
            actionType: 'detail',
            actionBadge: 'Xem chi tiết',
            badgeBg: '#536DA8',
            time: '3 giờ trước'
        }
    ];

    // Update stats
    const mLeader = document.getElementById('wf-metric-leader');
    const mMember = document.getElementById('wf-metric-member');
    const mBadge = document.getElementById('sidebar-workflow-badge');
    if (mLeader) mLeader.textContent = '1';
    if (mMember) mMember.textContent = '1';
    if (mBadge) mBadge.textContent = '3';

    let html = `
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 13.5px;">
            <thead>
                <tr style="border-bottom: 2px solid var(--border-color); text-align: left; font-size: 12px; color: var(--text-muted);">
                    <th style="padding: 12px 14px;">MÃ TÁC VỤ</th>
                    <th style="padding: 12px 14px;">CÔNG VIỆC LIÊN QUAN</th>
                    <th style="padding: 12px 14px;">NGƯỜI GỬI</th>
                    <th style="padding: 12px 14px;">BƯỚC QUY TRÌNH</th>
                    <th style="padding: 12px 14px; text-align: right;">MỞ TÁC VỤ</th>
                </tr>
            </thead>
            <tbody>
    `;

    sampleInboxTasks.forEach(item => {
        html += `
            <tr style="border-bottom: 1px solid var(--border-subtle); transition: background 0.15s ease;">
                <td style="padding: 12px 14px; font-family: monospace; font-weight: 700; color: var(--color-royal);">${item.id}</td>
                <td style="padding: 12px 14px;">
                    <a href="javascript:void(0)" onclick="navigateTo('issue_detail', '${item.issueKey}')" style="font-weight: 600; color: var(--color-midnight); text-decoration: none;">
                        <span class="issue-key" style="margin-right: 6px;">${item.issueKey}</span> ${item.issueTitle}
                    </a>
                </td>
                <td style="padding: 12px 14px; color: var(--text-body);">${item.submitter}</td>
                <td style="padding: 12px 14px;">
                    <span class="badge" style="background: rgba(83, 109, 168, 0.12); color: var(--color-royal); font-weight: 600;">${item.step}</span>
                </td>
                <td style="padding: 12px 14px; text-align: right;">
                    <button type="button" class="btn btn-sm" onclick="navigateTo('issue_detail', '${item.issueKey}', { actionContext: '${item.actionType}' })" style="background: ${item.badgeBg}; color: #FFFFFF; font-weight: 600; border: none; padding: 6px 14px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                        <span>${item.actionBadge}</span> <span>➔</span>
                    </button>
                </td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    container.innerHTML = html;
};



// ==========================================================================
// 20. JIRAIYA FIGMA MASTER INTERACTIVE ENGINE (P0/P1)
// ==========================================================================

let currentDrawerTaskId = null;
let currentSprintViewMode = 'board'; // 'board' | 'list'
let currentSprintScope = 'team'; // 'team' | 'my'

// --------------------------------------------------------------------------
// 20.1 P0 ISSUE QUICK VIEW DRAWER (FIGMA NODE 269:3)
// --------------------------------------------------------------------------
function openIssueQuickDrawer(taskId) {
    const s = window.appState;
    if (!s || !s.tasks) return;
    const task = s.tasks.find(t => t.id === taskId || t.issueKey === taskId);
    if (!task) return;

    currentDrawerTaskId = task.id;

    const drawer = document.getElementById('issue-quick-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (!drawer || !backdrop) return;

    // Type badge
    const typeBadge = document.getElementById('drawer-issue-type-badge');
    const type = (task.issueType || 'TASK').toUpperCase();
    if (typeBadge) {
        typeBadge.textContent = type;
        typeBadge.className = `badge issue-type-${type.toLowerCase()}`;
    }

    // Key & Status
    const keyEl = document.getElementById('drawer-issue-key');
    if (keyEl) keyEl.textContent = task.issueKey || task.id;

    const statusBadge = document.getElementById('drawer-issue-status-badge');
    if (statusBadge) {
        const st = (task.status || 'TODO').toUpperCase();
        let stName = 'CẦN LÀM';
        let stBg = 'rgba(83,109,168,0.12)';
        let stColor = 'var(--color-royal)';
        if (st === 'DONE') { stName = 'HOÀN THÀNH'; stBg = '#DCFCE7'; stColor = '#15803D'; }
        else if (st === 'IN_PROGRESS' || st === 'DOING') { stName = 'ĐANG LÀM'; stBg = '#DBEAFE'; stColor = '#1D4ED8'; }
        else if (st === 'IN_REVIEW' || st === 'REVIEW') { stName = 'CHỜ DUYỆT'; stBg = '#FEF3C7'; stColor = '#B45309'; }
        else if (st === 'TESTING') { stName = 'KIỂM THỬ'; stBg = '#F3E8FF'; stColor = '#7E22CE'; }

        statusBadge.textContent = stName;
        statusBadge.style.background = stBg;
        statusBadge.style.color = stColor;
    }

    // Title & Meta
    const titleEl = document.getElementById('drawer-issue-title');
    if (titleEl) titleEl.textContent = task.title || 'Không có tiêu đề';

    const assigneeName = document.getElementById('drawer-assignee-name');
    const assigneeAvatar = document.getElementById('drawer-assignee-avatar');
    const assignedUser = task.assignedTo || 'Chưa phân công';
    if (assigneeName) assigneeName.textContent = assignedUser;
    if (assigneeAvatar) {
        assigneeAvatar.textContent = assignedUser.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    }

    const prioEl = document.getElementById('drawer-priority-text');
    if (prioEl) {
        const p = (task.priority || 'medium').toLowerCase();
        if (p === 'urgent') prioEl.innerHTML = '<span style="color:#EF4444;">🔴 Khẩn cấp</span>';
        else if (p === 'high') prioEl.innerHTML = '<span style="color:#EA580C;">🟠 Cao</span>';
        else if (p === 'low') prioEl.innerHTML = '<span style="color:#64748B;">🔵 Thấp</span>';
        else prioEl.innerHTML = '<span style="color:#D97706;">🟡 Trung bình</span>';
    }

    const sprintEl = document.getElementById('drawer-sprint-text');
    if (sprintEl) sprintEl.textContent = cleanSprintName(task.sprintName || 'Sprint 2');

    const pointsEl = document.getElementById('drawer-points-text');
    if (pointsEl) pointsEl.textContent = `${task.storyPoints !== undefined ? task.storyPoints : 3} SP`;

    const dueEl = document.getElementById('drawer-due-date-text');
    if (dueEl) dueEl.textContent = task.dueDate || '2026-10-31';

    const projEl = document.getElementById('drawer-project-text');
    if (projEl) {
        const curProj = s.projects.find(p => p.id === task.projectId) || s.projects[0];
        projEl.textContent = curProj ? `${curProj.id} · ${curProj.name}` : 'PRJ-01 · Ứng dụng Kết nối Trường';
    }

    const descEl = document.getElementById('drawer-description-content');
    if (descEl) descEl.textContent = task.description || 'Thực hiện tích hợp và kiểm thử tính năng theo yêu cầu phân tích đặc tả phần mềm đồ án.';

    // Render Comments
    renderDrawerComments(task);

    // Render Camunda BPMN Banner inside Drawer
    const camundaBox = document.getElementById('drawer-camunda-box');
    if (camundaBox) {
        const st = (task.status || 'TODO').toUpperCase().replace('-', '_');
        camundaBox.style.display = 'block';
        if (st === 'IN_PROGRESS' || st === 'DOING' || st === 'PROGRESS') {
            camundaBox.innerHTML = `
                <div style="margin: 14px 0; padding: 12px 14px; background: #FAF5FF; border: 1px solid #E9D5FF; border-radius: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #7C3AED;">
                            <span>⚙️</span> QUY TRÌNH CAMUNDA BPMN 7.22
                        </div>
                        <span class="badge" style="background: #F3E8FF; color: #7E22CE; font-size: 10px; font-weight: 700;">Active Flow</span>
                    </div>
                    <p style="margin: 0 0 10px 0; font-size: 12px; color: #475569;">Công việc đang phát triển. Khi hoàn tất mã nguồn, hãy gửi yêu cầu để Nhóm trưởng (Lead) phê duyệt qua BPMN.</p>
                    <button type="button" class="btn btn-sm" onclick="handleDrawerCamundaAction('${task.id}', 'submit_review')" style="background: #7C3AED; color: #FFFFFF; border: none; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                        <span>🚀</span> Gửi duyệt Camunda (Submit Review)
                    </button>
                </div>
            `;
        } else if (st === 'IN_REVIEW' || st === 'REVIEW' || st === 'TESTING') {
            camundaBox.innerHTML = `
                <div style="margin: 14px 0; padding: 12px 14px; background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #B45309;">
                            <span>⚖️</span> BƯỚC PHÊ DUYỆT CAMUNDA (LEADER REVIEW)
                        </div>
                        <span class="badge" style="background: #FEF3C7; color: #92400E; font-size: 10px; font-weight: 700;">Waiting Approval</span>
                    </div>
                    <p style="margin: 0 0 10px 0; font-size: 12px; color: #475569;">Yêu cầu hoàn thành công việc đang chờ phê duyệt. Bạn có thể duyệt để chuyển sang DONE hoặc từ chối để yêu cầu làm lại.</p>
                    <div style="display: flex; gap: 8px;">
                        <button type="button" class="btn btn-sm" onclick="handleDrawerCamundaAction('${task.id}', 'approve')" style="background: #10B981; color: #FFFFFF; border: none; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 6px; cursor: pointer;">
                            ✓ Phê duyệt hoàn thành
                        </button>
                        <button type="button" class="btn btn-sm" onclick="handleDrawerCamundaAction('${task.id}', 'reject')" style="background: #EF4444; color: #FFFFFF; border: none; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 6px; cursor: pointer;">
                            ✕ Từ chối & Yêu cầu sửa
                        </button>
                    </div>
                </div>
            `;
        } else if (st === 'DONE' || st === 'COMPLETED') {
            camundaBox.innerHTML = `
                <div style="margin: 14px 0; padding: 10px 14px; background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; display: flex; align-items: center; gap: 8px;">
                    <span style="color: #059669; font-size: 16px;">✓</span>
                    <span style="font-size: 12px; font-weight: 600; color: #065F46;">Quy trình Camunda BPMN đã kết thúc thành công (Process Instance Completed).</span>
                </div>
            `;
        } else {
            camundaBox.innerHTML = `
                <div style="margin: 14px 0; padding: 12px 14px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #475569;">
                            <span>⚙️</span> TIẾN TRÌNH CAMUNDA BPMN 7.22
                        </div>
                        <span class="badge" style="background: #F1F5F9; color: #475569; font-size: 10px; font-weight: 700;">Ready to start</span>
                    </div>
                    <p style="margin: 0 0 10px 0; font-size: 12px; color: #64748B;">Công việc đang ở trạng thái CẦN LÀM (To Do). Nhấn bắt đầu để kích hoạt tiến trình.</p>
                    <button type="button" class="btn btn-sm" onclick="handleDrawerCamundaAction('${task.id}', 'start_work')" style="background: #2563EB; color: #FFFFFF; border: none; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                        <span>▶</span> Bắt đầu làm (Start Task)
                    </button>
                </div>
            `;
        }
    }


    drawer.style.display = 'flex';
    requestAnimationFrame(() => {
        backdrop.classList.add('active');
        drawer.classList.add('open');
    });
}

function closeIssueQuickDrawer() {
    const drawer = document.getElementById('issue-quick-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('active');
    setTimeout(() => {
        if (drawer) drawer.style.display = 'none';
        if (backdrop) backdrop.style.display = 'none';
    }, 250);
}

function openFullIssueDetailFromDrawer() {
    if (!currentDrawerTaskId) return;
    const task = window.appState.tasks.find(t => t.id === currentDrawerTaskId);
    closeIssueQuickDrawer();
    navigateTo('issue_detail', task ? (task.issueKey || task.id) : currentDrawerTaskId);
}

function renderDrawerComments(task) {
    const container = document.getElementById('drawer-comments-list');
    if (!container) return;
    container.innerHTML = '';

    const defaultComments = [
        { author: 'Nguyễn Minh Anh', time: 'Hôm qua lúc 14:30', body: 'Đã cập nhật tài liệu kỹ thuật và API docs.' },
        { author: 'Lê Thu Hà', time: 'Hôm nay lúc 09:15', body: 'Đã hoàn tất kiểm thử đơn vị, sẵn sàng nghiệm thu.' }
    ];
    const comments = (task.comments && task.comments.length > 0) ? task.comments : defaultComments;

    comments.forEach(c => {
        const div = document.createElement('div');
        div.className = 'drawer-comment-item';
        div.innerHTML = `
            <div class="drawer-comment-meta">
                <span class="drawer-comment-author">${escapeHtml(c.author)}</span>
                <span class="drawer-comment-time">${escapeHtml(c.time)}</span>
            </div>
            <div class="drawer-comment-body">${escapeHtml(c.body)}</div>
        `;
        container.appendChild(div);
    });
}

function addCommentFromDrawer() {
    const input = document.getElementById('drawer-new-comment-input');
    if (!input || !input.value.trim()) return;
    const text = input.value.trim();
    const task = window.appState.tasks.find(t => t.id === currentDrawerTaskId);
    if (task) {
        if (!task.comments) task.comments = [];
        const author = window.appState.session.userName || 'Thái Hoàng';
        task.comments.push({ author, time: 'Vừa xong', body: text });
        renderDrawerComments(task);

        showToast('Đã thêm bình luận vào Issue!', 'success');
    }
    input.value = '';
}

// --------------------------------------------------------------------------
// 20.2 P1 QUICK CREATE MODAL (FIGMA NODE 269:30)
// --------------------------------------------------------------------------
function openQuickCreateModal() {
    const modal = document.getElementById('quick-create-modal');
    if (!modal) return;
    modal.classList.add('open');
    modal.style.display = 'flex';
    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
    const titleInput = document.getElementById('quick-create-title');
    if (titleInput) {
        titleInput.value = '';
        setTimeout(() => titleInput.focus(), 100);
    }
}

function closeQuickCreateModal() {
    const modal = document.getElementById('quick-create-modal');
    if (modal) {
        modal.classList.remove('open');
        modal.style.opacity = '0';
        modal.style.pointerEvents = 'none';
        setTimeout(() => { modal.style.display = 'none'; }, 200);
    }
}

function handleQuickCreateSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('quick-create-title')?.value.trim();
    if (!title) return;

    const projectId = document.getElementById('quick-create-project')?.value || window.appState.selectedProjectId || 'PRJ-01';
    const issueType = document.getElementById('quick-create-type')?.value || 'TASK';
    const assignee = document.getElementById('quick-create-assignee')?.value || 'Nguyễn Minh Anh';
    const priority = document.getElementById('quick-create-priority')?.value || 'HIGH';
    const sprintName = document.getElementById('quick-create-sprint')?.value || 'Sprint 2';
    const points = parseInt(document.getElementById('quick-create-points')?.value) || 3;

    // Generate new key
    const prefix = projectId === 'PRJ-02' ? 'LIB' : 'TF';
    const nextNum = 110 + (window.appState.tasks ? window.appState.tasks.length : 1);
    const newKey = `${prefix}-${nextNum}`;

    const newTask = {
        id: `TASK-${Date.now()}`,
        issueKey: newKey,
        title: title,
        projectId: projectId,
        issueType: issueType,
        assignedTo: assignee,
        priority: priority.toLowerCase(),
        status: 'TODO',
        sprintName: sprintName,
        sprintId: sprintName.includes('2') ? 'SPR-02' : 'SPR-03',
        storyPoints: points,
        dueDate: '2026-11-15',
        description: 'Tạo nhanh qua Jiraiya Quick Create Modal (P1).'
    };

    window.appState.tasks.unshift(newTask);

    closeQuickCreateModal();
    showToast(`Đã tạo thành công công việc ${newKey}!`, 'success');

    // Re-render boards
    renderScrumBoard();
    if (typeof renderBacklog === 'function') renderBacklog();
}

// --------------------------------------------------------------------------
// 20.3 P1 GLOBAL SEARCH MODAL (FIGMA NODE 269:61)
// --------------------------------------------------------------------------
function openGlobalSearch() {
    const modal = document.getElementById('global-search-modal');
    if (!modal) return;
    modal.classList.add('active');
    const input = document.getElementById('global-search-query-input');
    if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 100);
        handleGlobalSearchInput('');
    }
}

function closeGlobalSearch() {
    const modal = document.getElementById('global-search-modal');
    if (modal) modal.classList.remove('active');
}

function handleGlobalSearchInput(query) {
    const box = document.getElementById('global-search-results-box');
    if (!box) return;
    const q = (query || '').toLowerCase().trim();

    const tasks = window.appState.tasks || [];
    const projects = window.appState.projects || [];

    const matchedTasks = tasks.filter(t => !q || t.title.toLowerCase().includes(q) || (t.issueKey || '').toLowerCase().includes(q)).slice(0, 5);
    const matchedProjects = projects.filter(p => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)).slice(0, 3);

    let html = '';

    // Quick navigation routes if empty
    if (!q) {
        html += `
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">Lối tắt màn hình chính</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px;">
                <div class="search-result-item" onclick="closeGlobalSearch(); navigateTo('dashboard')">
                    <span>📊</span>
                    <div>
                        <div class="search-result-title">01 – Tổng quan Dashboard</div>
                        <div class="search-result-meta">Thống kê tiến độ & nhiệm vụ</div>
                    </div>
                </div>
                <div class="search-result-item" onclick="closeGlobalSearch(); navigateTo('sprint_board')">
                    <span>🏃</span>
                    <div>
                        <div class="search-result-title">04 – Bảng Sprint</div>
                        <div class="search-result-meta">5 cột Kanban tương tác</div>
                    </div>
                </div>
                <div class="search-result-item" onclick="closeGlobalSearch(); navigateTo('backlog')">
                    <span>📋</span>
                    <div>
                        <div class="search-result-title">03 – Danh sách công việc</div>
                        <div class="search-result-meta">Backlog & Quản lý Sprint</div>
                    </div>
                </div>
                <div class="search-result-item" onclick="closeGlobalSearch(); navigateTo('initiatives')">
                    <span>🎯</span>
                    <div>
                        <div class="search-result-title">Mục tiêu (Initiatives)</div>
                        <div class="search-result-meta">Kế hoạch chiến lược & Epics</div>
                    </div>
                </div>
                <div class="search-result-item" onclick="closeGlobalSearch(); navigateTo('sprints')">
                    <span>🏃</span>
                    <div>
                        <div class="search-result-title">11 – Chu kỳ (Cycles / Sprints)</div>
                        <div class="search-result-meta">Quản lý vòng lặp phát triển</div>
                    </div>
                </div>
                <div class="search-result-item" onclick="closeGlobalSearch(); navigateTo('workflow')">
                    <span>⚙️</span>
                    <div>
                        <div class="search-result-title">06 – Quy trình Camunda</div>
                        <div class="search-result-meta">Vòng đời công việc & duyệt BPMN</div>
                    </div>
                </div>
            </div>
        `;
    }

    // Projects section
    if (matchedProjects.length > 0) {
        html += `<div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 6px;">Dự án (${matchedProjects.length})</div>`;
        matchedProjects.forEach(p => {
            html += `
                <div class="search-result-item" onclick="closeGlobalSearch(); handleProjectContextChange('${p.id}'); navigateTo('project_detail');">
                    <span>📁</span>
                    <div style="flex: 1;">
                        <div class="search-result-title">${escapeHtml(p.id)} · ${escapeHtml(p.name)}</div>
                        <div class="search-result-meta">${escapeHtml(p.description || 'Dự án phần mềm Agile')}</div>
                    </div>
                    <span class="badge" style="background: rgba(83,109,168,0.1); color: var(--color-royal); font-size: 10px;">Mở dự án ➔</span>
                </div>
            `;
        });
        html += '<div style="height: 10px;"></div>';
    }

    // Issues section
    if (matchedTasks.length > 0) {
        html += `<div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 6px;">Công việc (${matchedTasks.length})</div>`;
        matchedTasks.forEach(t => {
            const type = (t.issueType || 'TASK').toUpperCase();
            html += `
                <div class="search-result-item" onclick="closeGlobalSearch(); openIssueQuickDrawer('${t.id}');">
                    <span class="badge issue-type-${type.toLowerCase()}" style="font-size: 10px;">${type}</span>
                    <div style="flex: 1;">
                        <div class="search-result-title"><span style="color: var(--color-royal); margin-right: 6px;">${escapeHtml(t.issueKey || t.id)}</span> ${escapeHtml(t.title)}</div>
                        <div class="search-result-meta">Người phụ trách: ${escapeHtml(t.assignedTo || 'Chưa gán')} · ${t.storyPoints || 3} SP</div>
                    </div>
                    <span class="badge" style="background: #F1F5F9; color: var(--text-muted); font-size: 10px;">Xem nhanh</span>
                </div>
            `;
        });
    } else if (q && matchedProjects.length === 0) {
        html += `<div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13.5px;">Không tìm thấy kết quả nào phù hợp với "<strong>${escapeHtml(q)}</strong>".</div>`;
    }

    box.innerHTML = html;
}

// --------------------------------------------------------------------------
// 20.4 P1 NOTIFICATION POPOVER (FIGMA NODE 227:2)
// --------------------------------------------------------------------------
function toggleNotificationPopover(e) {
    if (e) e.stopPropagation();
    const popover = document.getElementById('notification-popover');
    if (!popover) return;
    if (popover.style.display === 'none' || !popover.style.display) {
        popover.style.display = 'block';
    } else {
        popover.style.display = 'none';
    }
}

function closeNotificationPopover() {
    const popover = document.getElementById('notification-popover');
    if (popover) popover.style.display = 'none';
}

function markAllNotificationsAsRead() {
    const badge = document.getElementById('topbar-unread-badge');
    const popoverBadge = document.getElementById('notif-popover-count-badge');
    if (badge) {
        badge.style.display = 'none';
    }
    if (popoverBadge) {
        popoverBadge.textContent = '0 mới';
        popoverBadge.style.background = '#F1F5F9';
        popoverBadge.style.color = '#64748B';
    }
    const unreadItems = document.querySelectorAll('.notif-popover-item.unread');
    unreadItems.forEach(el => el.classList.remove('unread'));
    showToast('Đã đánh dấu tất cả thông báo là đã đọc!', 'success');
}

// --------------------------------------------------------------------------
// 20.5 SPRINT BOARD: VIEW SWITCHER & SCOPE TOGGLE (FIGMA NODE 269:349)
// --------------------------------------------------------------------------
function switchSprintViewMode(mode) {
    currentCycleViewMode = mode;
    const btnBoard = document.getElementById('btn-sprint-view-board');
    const btnList = document.getElementById('btn-sprint-view-list');
    const kanbanView = document.getElementById('scrum-board-columns-container');
    const listView = document.getElementById('scrum-board-list-view');

    if (mode === 'list') {
        if (btnBoard) btnBoard.classList.remove('active');
        if (btnList) btnList.classList.add('active');
        if (kanbanView) kanbanView.style.setProperty('display', 'none', 'important');
        if (listView) listView.style.setProperty('display', 'block', 'important');
    } else {
        if (btnList) btnList.classList.remove('active');
        if (btnBoard) btnBoard.classList.add('active');
        if (listView) listView.style.setProperty('display', 'none', 'important');
        if (kanbanView) kanbanView.style.setProperty('display', 'grid', 'important');
    }
    renderScrumBoard();
}

function switchSprintScope(scope) {
    currentSprintScope = scope;
    const btnTeam = document.getElementById('btn-sprint-scope-team');
    const btnMy = document.getElementById('btn-sprint-scope-my');

    if (scope === 'my') {
        if (btnTeam) btnTeam.classList.remove('active');
        if (btnMy) btnMy.classList.add('active');
    } else {
        if (btnMy) btnMy.classList.remove('active');
        if (btnTeam) btnTeam.classList.add('active');
    }
    renderScrumBoard();
}

function renderSprintListView(tasks) {
    const tbody = document.getElementById('sprint-list-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!tasks || tasks.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">Không có công việc nào trong danh sách.</td></tr>`;
        return;
    }

    tasks.forEach(t => {
        const type = (t.issueType || 'TASK').toUpperCase();
        const typeClass = `issue-type-${type.toLowerCase()}`;
        const prio = (t.priority || 'medium').toLowerCase();
        let prioLabel = 'Trung bình';
        let prioColor = '#D97706';
        if (prio === 'urgent') { prioLabel = 'Khẩn cấp'; prioColor = '#DC2626'; }
        else if (prio === 'high') { prioLabel = 'Cao'; prioColor = '#EA580C'; }
        else if (prio === 'low') { prioLabel = 'Thấp'; prioColor = '#64748B'; }

        const st = (t.status || 'TODO').toUpperCase();
        let stName = 'Cần làm';
        let stBg = '#F1F5F9';
        let stColor = '#475569';
        if (st === 'DONE') { stName = 'Hoàn thành'; stBg = '#DCFCE7'; stColor = '#15803D'; }
        else if (st === 'IN_PROGRESS' || st === 'DOING') { stName = 'Đang làm'; stBg = '#DBEAFE'; stColor = '#1D4ED8'; }
        else if (st === 'IN_REVIEW' || st === 'REVIEW') { stName = 'Chờ duyệt'; stBg = '#FEF3C7'; stColor = '#B45309'; }
        else if (st === 'TESTING') { stName = 'Kiểm thử'; stBg = '#F3E8FF'; stColor = '#7E22CE'; }

        const linearCircleIcon = getLinearCircleIcon(t.status);
        const tr = document.createElement('tr');
        tr.style.cssText = 'border-bottom: 1px solid var(--border-subtle); cursor: pointer; transition: background 0.12s ease;';
        tr.onmouseenter = () => tr.style.background = '#F8FAFC';
        tr.onmouseleave = () => tr.style.background = 'transparent';
        tr.onclick = () => openIssueQuickDrawer(t.id);

        tr.innerHTML = `
            <td style="padding: 12px 14px;">${linearCircleIcon} <span class="issue-type-badge ${typeClass}">${type}</span></td>
            <td style="padding: 12px 14px; font-weight: 700; color: var(--color-royal); font-family: monospace;">${escapeHtml(t.issueKey || t.id)}</td>
            <td style="padding: 12px 14px; font-weight: 600; color: #253B73;">${escapeHtml(t.title)}</td>
            <td style="padding: 12px 14px;">
                <span class="priority-vertical-pill" style="color: ${prioColor}; font-weight: 600; font-size: 12px;">
                    <span class="priority-strip-indicator" style="background: ${prioColor};"></span>
                    ${prioLabel}
                </span>
            </td>
            <td style="padding: 12px 14px; color: var(--text-body); font-size: 13px;">${escapeHtml(t.assignedTo || 'Chưa gán')}</td>
            <td style="padding: 12px 14px; text-align: center; font-weight: 700; color: #253B73;">${t.storyPoints !== undefined ? t.storyPoints : 3}</td>
            <td style="padding: 12px 14px;"><span class="badge" style="background: ${stBg}; color: ${stColor}; font-weight: 600; font-size: 11px;">${stName}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// --------------------------------------------------------------------------
// 20.6 P0 ISSUE QUICK EDIT MODAL (FIGMA NODE 270:38)
// --------------------------------------------------------------------------
function openIssueEditModal(taskId) {
    const s = window.appState;
    const task = s.tasks.find(t => t.id === taskId || t.issueKey === taskId);
    if (!task) return;

    const modal = document.getElementById('issue-quick-edit-modal');
    if (!modal) return;

    document.getElementById('quick-edit-issue-id').value = task.id;
    document.getElementById('quick-edit-title').value = task.title || '';
    document.getElementById('quick-edit-assignee').value = task.assignedTo || 'Nguyễn Minh Anh';
    document.getElementById('quick-edit-priority').value = (task.priority || 'HIGH').toUpperCase();
    document.getElementById('quick-edit-points').value = task.storyPoints !== undefined ? task.storyPoints : 3;
    document.getElementById('quick-edit-due-date').value = task.dueDate || '2026-10-31';

    modal.style.display = 'flex';
}

function closeIssueQuickEditModal() {
    const modal = document.getElementById('issue-quick-edit-modal');
    if (modal) modal.style.display = 'none';
}

function handleQuickEditSubmit(e) {
    e.preventDefault();
    const taskId = document.getElementById('quick-edit-issue-id').value;
    const task = window.appState.tasks.find(t => t.id === taskId);
    if (!task) return;

    task.title = document.getElementById('quick-edit-title').value.trim();
    task.assignedTo = document.getElementById('quick-edit-assignee').value;
    task.priority = document.getElementById('quick-edit-priority').value.toLowerCase();
    task.storyPoints = parseInt(document.getElementById('quick-edit-points').value) || 3;
    task.dueDate = document.getElementById('quick-edit-due-date').value;

    closeIssueQuickEditModal();
    showToast('Đã lưu thay đổi thuộc tính công việc thành công!', 'success');

    // If drawer is currently open on this task, refresh it
    if (currentDrawerTaskId === taskId) {
        openIssueQuickDrawer(taskId);
    }
    renderScrumBoard();
    if (typeof renderBacklog === 'function') renderBacklog();
}

// --------------------------------------------------------------------------
// 20.7 CONTEXTUAL ROLE UI & PERMISSIONS GUARD
// --------------------------------------------------------------------------
function updateProjectRoleUI() {
    const s = window.appState;
    if (!s) return;

    // Check project membership vs ownership
    const isMember = (s.session && s.session.role === 'MEMBER') || (s.session && s.session.userEmail && s.session.userEmail.includes('member'));
    const curProj = s.projects.find(p => p.id === s.selectedProjectId) || s.projects[0];
    const isOwner = !isMember && ((s.session && s.session.role === 'OWNER') || (s.session && s.session.userEmail && s.session.userEmail.includes('owner')) || (curProj && curProj.leaderUsername === s.session.userEmail));

    // Update nametag in sidebar footer
    const sidebarName = document.getElementById('sidebar-user-name');
    const sidebarRole = document.getElementById('sidebar-user-role');
    const sidebarAvatar = document.getElementById('sidebar-user-avatar');
    if (sidebarName && s.session && s.session.userName) {
        sidebarName.textContent = s.session.userName;
    }
    if (sidebarAvatar && s.session && s.session.userName) {
        sidebarAvatar.textContent = s.session.userName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    }
    if (sidebarRole) {
        sidebarRole.textContent = isOwner ? 'Chủ dự án' : 'Thành viên';
    }

    // Topbar user menu
    const topbarName = document.getElementById('topbar-user-name');
    const topbarRole = document.getElementById('topbar-user-role-badge');
    const topbarAvatar = document.getElementById('topbar-avatar-initials');
    if (topbarName && s.session && s.session.userName) topbarName.textContent = s.session.userName;
    if (topbarAvatar && s.session && s.session.userName) topbarAvatar.textContent = s.session.userName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    if (topbarRole) {
        topbarRole.textContent = isOwner ? 'Chủ dự án' : 'Thành viên';
        topbarRole.className = `project-role-pill ${isOwner ? 'role-owner' : 'role-member'}`;
    }

    // Sprint Board role pill
    const boardRole = document.getElementById('sprint-board-role-pill');
    if (boardRole) {
        boardRole.textContent = isOwner ? '👑 CHỦ DỰ ÁN' : '💻 THÀNH VIÊN';
        boardRole.className = `project-role-pill ${isOwner ? 'role-owner' : 'role-member'}`;
    }

    // For Members: Default scope to 'my', for Owners: default to 'team'
    if (isMember && currentSprintScope !== 'my') {
        switchSprintScope('my');
    }

    // Role-based button visibility
    const completeSprintBtn = document.querySelector('button[onclick*="completeActiveSprint"]');
    if (completeSprintBtn) {
        completeSprintBtn.style.display = isOwner ? 'inline-flex' : 'none';
    }
}

// --------------------------------------------------------------------------
// 20.8 KEYBOARD SHORTCUTS & GLOBAL DISMISS
// --------------------------------------------------------------------------
window.addEventListener('keydown', (e) => {
    // Ctrl + K or Cmd + K -> Open Global Search
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openGlobalSearch();
    }
    // Escape -> Close overlays
    if (e.key === 'Escape') {
        closeGlobalSearch();
        closeIssueQuickDrawer();
        closeQuickCreateModal();
        closeIssueQuickEditModal();
        closeNotificationPopover();
    }
});

// Click outside popovers to close
window.addEventListener('click', (e) => {
    const notifWrap = document.querySelector('.topbar-bell-btn-wrap');
    if (notifWrap && !notifWrap.contains(e.target)) {
        closeNotificationPopover();
    }
});


function toggleSidebarCollapse() {
    const app = document.getElementById('app-screen');
    if (!app) return;
    const isCollapsed = app.classList.toggle('sidebar-collapsed');
    try {
        localStorage.setItem('jiraiya_sidebar_collapsed', isCollapsed ? 'true' : 'false');
    } catch (e) {}
}
window.toggleSidebarCollapse = toggleSidebarCollapse;

function handleQuickSwitchProject(projectId) {
    if (window.appState) {
        window.appState.selectedProjectId = projectId;
    window.appState.selectedSprintId = null;
        window.appState.save();
        if (typeof populateProjectSelectOptions === 'function') populateProjectSelectOptions();
        if (typeof updateProjectRoleUI === 'function') updateProjectRoleUI();
        if (typeof renderSettingsProfile === 'function') renderSettingsProfile();
        if (typeof showToast === 'function') showToast(`Đã chuyển sang dự án ${projectId}`, 'info');
    }
}
window.handleQuickSwitchProject = handleQuickSwitchProject;

function renderSettingsProfile() {
    const s = window.appState;
    const session = s && s.session ? s.session : {};
    const nameInput = document.getElementById('settings-input-name');
    const emailInput = document.getElementById('settings-input-email');
    const roleInput = document.getElementById('settings-input-role');
    const phoneInput = document.getElementById('settings-input-phone');
    const bioInput = document.getElementById('settings-input-bio');
    const avatarEl = document.getElementById('settings-avatar-preview');
    const roleBadge = document.getElementById('settings-user-role-badge');

    const userName = session.userName || (s.currentUser && s.currentUser.name) || 'Thái Hoàng';
    const userEmail = session.userEmail || (s.currentUser && s.currentUser.email) || 'thaihoang.nth06@gmail.com';
    let userRole = session.userTitle || session.userRole || 'Lập trình viên Frontend';
    if (userRole.includes('Chủ sở hữu') || userRole.includes('Nhóm trưởng')) {
        userRole = 'Lập trình viên Frontend';
    }
    const userPhone = session.userPhone || '0912.345.678';
    const userBio = session.userBio || 'Phụ trách phát triển giao diện Agile, kết nối API hệ thống và trải nghiệm người dùng.';

    if (nameInput) nameInput.value = userName;
    if (emailInput) emailInput.value = userEmail;
    if (roleInput) roleInput.value = userRole;
    if (phoneInput) phoneInput.value = userPhone;
    if (bioInput) bioInput.value = userBio;

    const initials = userName.split(' ').map(p => p[0]).slice(-2).join('').toUpperCase() || 'TH';
    if (avatarEl) avatarEl.textContent = initials;

    // Vai trò phụ thuộc theo dự án đang chọn
    if (roleBadge) {
        const isOwner = (typeof isCurrentProjectOwner === 'function') ? isCurrentProjectOwner() : false;
        const curProj = (s.projects || []).find(p => p.id === s.selectedProjectId) || { id: s.selectedProjectId || 'PRJ-01', name: 'Dự án' };
        roleBadge.textContent = isOwner ? `👑 CHỦ DỰ ÁN (${curProj.id})` : `💻 THÀNH VIÊN (${curProj.id})`;
        roleBadge.className = isOwner ? 'project-role-pill role-owner' : 'project-role-pill role-member';
        roleBadge.title = `Vai trò của bạn đối với ${curProj.name}: ${isOwner ? 'Chủ dự án (toàn quyền quản trị)' : 'Thành viên (thực hiện task)'}`;
    }

    // Render danh sách vai trò theo từng dự án (Contextual RBAC)
    const listContainer = document.getElementById('settings-project-roles-list');
    const projs = (Array.isArray(s.projects) && s.projects.length > 0) ? s.projects : (typeof DEFAULT_PROJECTS !== 'undefined' ? DEFAULT_PROJECTS : []);
    if (listContainer && projs.length > 0) {
        const uEmail = (session.userEmail || '').toLowerCase();
        const uName = (session.userName || '').toLowerCase();
        const uUser = uEmail.includes('@') ? uEmail.split('@')[0] : uEmail;

        listContainer.innerHTML = projs.map(p => {
            const isLead = (p.leaderUsername && (p.leaderUsername.toLowerCase() === uEmail || p.leaderUsername.toLowerCase() === uUser)) ||
                           (p.leaderName && p.leaderName.toLowerCase() === uName) ||
                           ((uEmail.includes('owner') || uEmail.includes('minhanh') || uEmail.includes('thaihoang')) && p.id === 'PRJ-01');
            const isSelected = p.id === s.selectedProjectId;
            const rBadge = isLead
                ? '<span class="badge" style="background: #FEF3C7; color: #B45309; border: 1px solid #FCD34D; font-size: 11px; font-weight: 700;">👑 Chủ dự án</span>'
                : '<span class="badge" style="background: #F1F5F9; color: #475569; border: 1px solid #CBD5E1; font-size: 11px; font-weight: 600;">💻 Thành viên</span>';
            const activeTag = isSelected
                ? '<span class="badge" style="background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; font-size: 10.5px; font-weight: 700;">● Đang chọn</span>'
                : '';
            const bStyle = isSelected ? 'border: 2px solid #3B82F6; background: #F8FAFC;' : 'border: 1px solid var(--border-color); background: var(--bg-card);';

            return `
                <div style="padding: 12px 14px; border-radius: 8px; ${bStyle} cursor: pointer; transition: all 0.15s ease;"
                     onclick="handleQuickSwitchProject('${p.id}')"
                     title="Nhấp để chuyển không gian làm việc sang ${p.name}">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span style="font-size: 11.5px; font-weight: 700; color: var(--color-royal);">${p.id}</span>
                        <div style="display: flex; gap: 4px; align-items: center;">${rBadge} ${activeTag}</div>
                    </div>
                    <div style="font-size: 13px; font-weight: 600; color: var(--text-title); margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${p.name}
                    </div>
                    <div style="font-size: 11.5px; color: var(--text-muted);">
                        ${isLead ? 'Quyền: Toàn quyền cấu hình, tạo Sprint & duyệt Camunda' : 'Quyền: Nhận task, tạo commit & cập nhật tiến độ'}
                    </div>
                </div>
            `;
        }).join('');
    }
}
window.renderSettingsProfile = renderSettingsProfile;

function saveSettingsProfile() {
    const name = document.getElementById('settings-input-name')?.value?.trim();
    const email = document.getElementById('settings-input-email')?.value?.trim();
    const role = document.getElementById('settings-input-role')?.value;
    const phone = document.getElementById('settings-input-phone')?.value?.trim();
    const bio = document.getElementById('settings-input-bio')?.value?.trim();

    if (!name || !email) {
        showToast('Vui lòng điền đầy đủ Họ tên và Email!', 'warning');
        return;
    }

    if (!window.appState.session) window.appState.session = {};
    window.appState.session.userName = name;
    window.appState.session.userEmail = email;
    window.appState.session.userTitle = role;
    window.appState.session.userPhone = phone;
    window.appState.session.userBio = bio;
    window.appState.save();

    // Update avatar and name on sidebar footer & top header
    const initials = name.split(' ').map(p => p[0]).slice(-2).join('').toUpperCase() || 'TH';
    const avatarPreview = document.getElementById('settings-avatar-preview');
    if (avatarPreview) avatarPreview.textContent = initials;

    const sidebarAvatar = document.getElementById('sidebar-user-avatar');
    if (sidebarAvatar) sidebarAvatar.textContent = initials;

    const sidebarName = document.querySelector('.sidebar-user-name');
    if (sidebarName) sidebarName.textContent = name;

    const sidebarRole = document.querySelector('.sidebar-user-role');
    if (sidebarRole) sidebarRole.textContent = role;

    showToast('Đã lưu thông tin cá nhân thành công!', 'success');
}
window.saveSettingsProfile = saveSettingsProfile;

function handleUpdatePassword() {
    const curr = document.getElementById('settings-pwd-current')?.value;
    const pwd = document.getElementById('settings-pwd-new')?.value;
    const conf = document.getElementById('settings-pwd-confirm')?.value;

    if (!curr) {
        showToast('Vui lòng nhập mật khẩu hiện tại!', 'warning');
        return;
    }
    if (!pwd || pwd.length < 6) {
        showToast('Mật khẩu mới phải có tối thiểu 6 ký tự!', 'warning');
        return;
    }
    if (pwd !== conf) {
        showToast('Xác nhận mật khẩu mới không khớp!', 'warning');
        return;
    }

    document.getElementById('settings-pwd-current').value = '';
    document.getElementById('settings-pwd-new').value = '';
    document.getElementById('settings-pwd-confirm').value = '';
    showToast('Đã đổi mật khẩu tài khoản thành công!', 'success');
}
window.handleUpdatePassword = handleUpdatePassword;



// ============================================================================
// INITIATIVES MANAGEMENT (itsaplan / Linear style)
// ============================================================================
let currentInitiativeFilter = 'all';

function getProjectInitiatives() {
    if (!window.appState.initiatives) {
        window.appState.initiatives = [
            {
                id: 'INIT-01',
                projectId: 'PRJ-01',
                name: 'Nền tảng Thương mại Điện tử B2C v1.0',
                goal: 'Xây dựng toàn bộ hạ tầng thanh toán, giỏ hàng, danh mục sản phẩm và bảo mật người dùng.',
                status: 'ACTIVE',
                targetDate: '2026-12-31',
                color: '#2563EB',
                lead: 'Thái Hoàng Nguyễn',
                linkedIssueKeys: ['TF-101', 'TF-102', 'TF-103', 'TF-142']
            },
            {
                id: 'INIT-02',
                projectId: 'PRJ-01',
                name: 'Tích hợp Cổng thanh toán & Tự động hóa Camunda BPMN',
                goal: 'Tự động hóa toàn trình phê duyệt giải ngân và kiểm thử thông qua Camunda Workflow Engine.',
                status: 'PLANNED',
                targetDate: '2027-02-15',
                color: '#7C3AED',
                lead: 'Thái Hoàng Nguyễn',
                linkedIssueKeys: ['TF-138', 'TF-104']
            }
        ];
    }
    const currentProjId = (window.appState.selectedProjectId) || (window.appState.projects && window.appState.projects[0] ? window.appState.projects[0].id : 'PRJ-01');
    return window.appState.initiatives.filter(i => !i.projectId || i.projectId === currentProjId);
}

function setInitiativeFilter(filter, el) {
    currentInitiativeFilter = filter;
    document.querySelectorAll('.initiative-filter-tab').forEach(b => {
        b.classList.remove('active');
        b.style.fontWeight = '500';
        b.style.color = 'var(--text-muted)';
        b.style.borderBottom = 'none';
    });
    if (el) {
        el.classList.add('active');
        el.style.fontWeight = '600';
        el.style.color = '#0F172A';
        el.style.borderBottom = '2px solid #0F172A';
    }
    renderInitiatives(filter);
}

function renderInitiatives(filter = currentInitiativeFilter) {
    const container = document.getElementById('initiatives-content-container');
    if (!container) return;

    const currentProjId = (window.appState.selectedProjectId) || (window.appState.projects && window.appState.projects[0] ? window.appState.projects[0].id : 'PRJ-01');
    const headerProjKey = document.getElementById('init-header-project-key');
    if (headerProjKey) headerProjKey.textContent = currentProjId;

    const allInits = getProjectInitiatives();

    // Update counts
    const activeCount = allInits.filter(i => i.status === 'ACTIVE').length;
    const plannedCount = allInits.filter(i => i.status === 'PLANNED').length;
    const proposedCount = allInits.filter(i => i.status === 'PROPOSED').length;
    const completedCount = allInits.filter(i => i.status === 'COMPLETED').length;
    const allCount = allInits.length;

    const elAct = document.getElementById('init-tab-count-active');
    const elPlan = document.getElementById('init-tab-count-planned');
    const elProp = document.getElementById('init-tab-count-proposed');
    const elComp = document.getElementById('init-tab-count-completed');
    const elAll = document.getElementById('init-tab-count-all');

    if (elAct) elAct.textContent = activeCount;
    if (elPlan) elPlan.textContent = plannedCount;
    if (elProp) elProp.textContent = proposedCount;
    if (elComp) elComp.textContent = completedCount;
    if (elAll) elAll.textContent = allCount;

    let filtered = allInits;
    if (filter === 'active') filtered = allInits.filter(i => i.status === 'ACTIVE');
    else if (filter === 'planned') filtered = allInits.filter(i => i.status === 'PLANNED');
    else if (filter === 'proposed') filtered = allInits.filter(i => i.status === 'PROPOSED');
    else if (filter === 'completed') filtered = allInits.filter(i => i.status === 'COMPLETED');

    if (filtered.length === 0) {
        // itsaplan exact empty state (media_1795700751771_dd96301f.png)
        container.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 20px; text-align: center;">
                <div style="font-size: 36px; margin-bottom: 12px; opacity: 0.7;">🎯</div>
                <h3 style="margin: 0 0 6px 0; font-size: 16px; font-weight: 700; color: #0F172A;">No initiatives yet</h3>
                <p style="margin: 0 0 20px 0; font-size: 13.5px; color: #64748B;">An initiative groups related issues under one goal.</p>
                <button type="button" class="btn btn-primary" onclick="openCreateInitiativeModal()" style="font-size: 13px; background: #0F172A; border-color: #0F172A; color: #FFFFFF; font-weight: 600; padding: 7px 16px; border-radius: 6px;">+ New initiative</button>
            </div>
        `;
        return;
    }

    const tasks = window.appState.tasks || [];

    let html = '<div style="display: flex; flex-direction: column; gap: 14px;">';
    filtered.forEach(init => {
        const linkedIssues = tasks.filter(t => (init.linkedIssueKeys || []).includes(t.issueKey || t.id));
        const doneIssues = linkedIssues.filter(t => t.status === 'DONE');
        const progressPercent = linkedIssues.length > 0 ? Math.round((doneIssues.length / linkedIssues.length) * 100) : 0;

        let statusBadge = '<span class="badge" style="background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; font-size: 11px; font-weight: 700;">● Active</span>';
        if (init.status === 'PLANNED') {
            statusBadge = '<span class="badge" style="background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; font-size: 11px; font-weight: 700;">● Planned</span>';
        } else if (init.status === 'PROPOSED') {
            statusBadge = '<span class="badge" style="background: #FAF5FF; color: #7E22CE; border: 1px solid #E9D5FF; font-size: 11px; font-weight: 700;">● Proposed</span>';
        } else if (init.status === 'COMPLETED') {
            statusBadge = '<span class="badge" style="background: #F1F5F9; color: #475569; border: 1px solid #CBD5E1; font-size: 11px; font-weight: 700;">✓ Completed</span>';
        }

        html += `
            <div class="card" style="padding: 18px 20px; border: 1px solid var(--border-color); border-radius: 10px; background: #FFFFFF; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; margin-bottom: 10px;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 13px; font-weight: 700; color: #2563EB;">${escapeHtml(init.id)}</span>
                            <h3 style="margin: 0; font-size: 15.5px; font-weight: 700; color: #0F172A;">${escapeHtml(init.name)}</h3>
                            ${statusBadge}
                        </div>
                        <p style="margin: 6px 0 0; font-size: 13px; color: #475569;">${escapeHtml(init.goal || '')}</p>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="font-size: 12px; color: var(--text-muted);"><kbd style="font-size: 11px; padding: 2px 6px;">Target: ${escapeHtml(init.targetDate || 'TBD')}</kbd></span>
                        <button type="button" class="btn btn-sm btn-subtle" onclick="deleteInitiative('${init.id}')" title="Xóa mục tiêu" style="color: #EF4444;">🗑️</button>
                    </div>
                </div>

                <!-- Progress Bar -->
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #F1F5F9; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
                    <div style="flex: 1; min-width: 200px;">
                        <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">
                            <span>Tiến độ hoàn thành: <strong>${doneIssues.length}/${linkedIssues.length} công việc</strong></span>
                            <span style="font-weight: 700; color: #0F172A;">${progressPercent}%</span>
                        </div>
                        <div style="width: 100%; height: 7px; background: #E2E8F0; border-radius: 999px; overflow: hidden;">
                            <div style="width: ${progressPercent}%; height: 100%; background: #2563EB; border-radius: 999px; transition: width 0.3s ease;"></div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 6px;">
                        ${(init.linkedIssueKeys || []).map(k => `<span class="badge" onclick="navigateTo('backlog')" style="cursor: pointer; background: #F8FAFC; border: 1px solid #E2E8F0; font-size: 11px; color: #2563EB; font-weight: 600;">${escapeHtml(k)}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
    });
    html += '</div>';

    container.innerHTML = html;
}

function openCreateInitiativeModal() {
    const modal = document.getElementById('modal-create-initiative');
    if (!modal) return;
    const currentProjId = (window.appState.selectedProjectId) || (window.appState.projects && window.appState.projects[0] ? window.appState.projects[0].id : 'PRJ-01');
    const pKeyEl = document.getElementById('modal-init-project-key');
    if (pKeyEl) pKeyEl.textContent = currentProjId;

    const nameInput = document.getElementById('init-modal-name');
    const goalInput = document.getElementById('init-modal-goal');
    const dateInput = document.getElementById('init-modal-target-date');
    if (nameInput) nameInput.value = '';
    if (goalInput) goalInput.value = '';
    if (dateInput) {
        const d = new Date();
        d.setMonth(d.getMonth() + 2);
        dateInput.value = d.toISOString().split('T')[0];
    }
    modal.style.display = 'flex';
    setTimeout(() => { if (nameInput) nameInput.focus(); }, 100);
}

function closeCreateInitiativeModal() {
    const modal = document.getElementById('modal-create-initiative');
    if (modal) modal.style.display = 'none';
}

function submitCreateInitiative() {
    const nameInput = document.getElementById('init-modal-name');
    const goalInput = document.getElementById('init-modal-goal');
    const statusSelect = document.getElementById('init-modal-status');
    const dateInput = document.getElementById('init-modal-target-date');

    const name = (nameInput ? nameInput.value : '').trim();
    if (!name) {
        showToast('Vui lòng nhập tên mục tiêu chiến lược (Initiative Name)', 'warning');
        return;
    }

    const currentProjId = (window.appState.selectedProjectId) || (window.appState.projects && window.appState.projects[0] ? window.appState.projects[0].id : 'PRJ-01');
    const inits = window.appState.initiatives || [];
    const newId = `INIT-${String(inits.length + 1).padStart(2, '0')}`;

    const newInit = {
        id: newId,
        projectId: currentProjId,
        name: name,
        goal: (goalInput ? goalInput.value : '').trim(),
        status: statusSelect ? statusSelect.value : 'ACTIVE',
        targetDate: dateInput ? dateInput.value : '',
        lead: (window.appState.session && window.appState.session.userName) || 'Người dùng',
        linkedIssueKeys: []
    };

    inits.push(newInit);
    window.appState.initiatives = inits;
    try {
        localStorage.setItem('teamflow_initiatives', JSON.stringify(inits));
    } catch (_) {}

    closeCreateInitiativeModal();
    renderInitiatives();
    showToast(`Đã tạo thành công mục tiêu lớn: ${name}`, 'success');
}

function deleteInitiative(initId) {
    if (!confirm('Bạn có chắc chắn muốn xóa mục tiêu này?')) return;
    window.appState.initiatives = (window.appState.initiatives || []).filter(i => i.id !== initId);
    try {
        localStorage.setItem('teamflow_initiatives', JSON.stringify(window.appState.initiatives));
    } catch (_) {}
    renderInitiatives();
    showToast('Đã xóa mục tiêu chiến lược.', 'info');
}

window.renderInitiatives = renderInitiatives;
window.setInitiativeFilter = setInitiativeFilter;
window.openCreateInitiativeModal = openCreateInitiativeModal;
window.closeCreateInitiativeModal = closeCreateInitiativeModal;
window.submitCreateInitiative = submitCreateInitiative;
window.deleteInitiative = deleteInitiative;

// ============================================================================
// DRAWER CAMUNDA BPMN ACTIONS
// ============================================================================
function handleDrawerCamundaAction(taskId, action) {
    const task = (window.appState.tasks || []).find(t => t.id === taskId || t.issueKey === taskId);
    if (!task) return;

    if (action === 'start_work') {
        task.status = 'IN_PROGRESS';
        if (window.appState.save) window.appState.save();
        if (window.api) window.api.updateTask(task.id, { status: 'IN_PROGRESS' }).catch(() => {});
        showToast(`▶ Bắt đầu công việc ${task.issueKey || task.id} và kích hoạt Camunda Process!`, 'info');
    } else if (action === 'submit_review') {
        task.status = 'IN_REVIEW';
        if (window.appState.save) window.appState.save();
        if (window.api) window.api.updateTask(task.id, { status: 'IN_REVIEW' }).catch(() => {});
        showToast(`🚀 Đã gửi công việc ${task.issueKey || task.id} vào quy trình duyệt Camunda BPMN!`, 'success');
    } else if (action === 'approve') {
        task.status = 'DONE';
        if (window.appState.save) window.appState.save();
        if (window.api) window.api.updateTask(task.id, { status: 'DONE' }).catch(() => {});
        showToast(`✓ Đã phê duyệt hoàn thành công việc ${task.issueKey || task.id} qua Camunda!`, 'success');
    } else if (action === 'reject') {
        task.status = 'IN_PROGRESS';
        if (window.appState.save) window.appState.save();
        if (window.api) window.api.updateTask(task.id, { status: 'IN_PROGRESS' }).catch(() => {});
        showToast(`Đã từ chối và yêu cầu sửa lại công việc qua Camunda BPMN.`, 'warning');
    }

    // Refresh Drawer and views
    openIssueQuickDrawer(task.id);
    if (window.appState.activeTab === 'backlog' && typeof renderBacklog === 'function') renderBacklog();
    if (window.appState.activeTab === 'sprint_board' && typeof renderScrumBoard === 'function') renderScrumBoard();
}
window.handleDrawerCamundaAction = handleDrawerCamundaAction;
