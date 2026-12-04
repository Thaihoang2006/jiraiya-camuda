export const DEFAULT_COURSES = [
  {
    id: 'CLD301',
    code: 'CLD301',
    name: 'Điện toán đám mây',
    teacher: 'TS. Nguyễn Văn An',
    credits: 3,
    semester: 'Học kỳ I · 2026-2027',
    schedule: 'Thứ Ba & Năm · 08:00–10:00',
    room: 'Lab Cloud B2-405',
    progress: 68,
    archived: false,
    membersCount: 5,
    projectsCount: 1,
    description: 'Thiết kế, đóng gói container Docker, điều phối Kubernetes, triển khai dịch vụ đa người chơi real-time trên đám mây.',
    resources: [
      { name: 'Project-Cloud-Computing.pdf', updated: '12/10/2026', size: '1.4 MB' },
      { name: 'Huong_dan_Kubernetes_Deployment.pdf', updated: '18/10/2026', size: '920 KB' }
    ]
  },
  {
    id: 'AI3201',
    code: 'AI3201',
    name: 'Trí tuệ nhân tạo',
    teacher: 'PGS.TS. Trần Minh Tuấn',
    credits: 3,
    semester: 'Học kỳ I · 2026-2027',
    schedule: 'Thứ Hai & Tư · 13:30–15:30',
    room: 'A1-302',
    progress: 55,
    archived: false,
    membersCount: 5,
    projectsCount: 1,
    description: 'Tìm kiếm đối kháng Minimax, cắt tỉa Alpha-Beta, Monte Carlo Tree Search (MCTS) và xây dựng hàm Heuristic đánh giá thế cờ.',
    resources: [
      { name: 'Slide_Minimax_AlphaBeta.pdf', updated: '10/10/2026', size: '1.1 MB' },
      { name: 'Tieu_chi_danh_gia_AI_Chess.pdf', updated: '15/10/2026', size: '680 KB' }
    ]
  },
  {
    id: 'ADV2104',
    code: 'ADV2104',
    name: 'Lập trình nâng cao',
    teacher: 'ThS. Lê Hoàng Yến',
    credits: 3,
    semester: 'Học kỳ I · 2026-2027',
    schedule: 'Thứ Tư & Sáu · 09:00–11:00',
    room: 'Phòng máy B1-204',
    progress: 48,
    archived: false,
    membersCount: 5,
    projectsCount: 1,
    description: 'Kiến trúc 3 tầng chuẩn OOP (Entity - DAL - BUS - GUI), Design Patterns, xử lý ngoại lệ, JDBC/MySQL và kiểm thử đơn vị.',
    resources: [
      { name: 'De_cuong_Lap_trinh_nang_cao.pdf', updated: '09/10/2026', size: '980 KB' },
      { name: 'Mau_bao_cao_OOP_3_tang.docx', updated: '14/10/2026', size: '540 KB' }
    ]
  }
];

export const DEFAULT_PROJECTS = [
  {
    id: 'PRJ-01',
    code: 'CLD301',
    name: 'BGO – Board Games Online',
    courseId: 'CLD301',
    courseName: 'CLD301 · Điện toán đám mây',
    role: 'Trưởng nhóm',
    progress: 68,
    status: 'IN_PROGRESS',
    milestone: 'Demo Docker & Kubernetes BGO',
    tasksLeft: 5,
    leaderUsername: 'student',
    leaderName: 'Thái Hoàng Nguyễn',
    dueDate: '2026-12-20',
    description: 'Nền tảng Board Games Online đa người chơi gồm 5 tựa game (Cờ Caro, Cờ Cá Ngựa, Gem Kingdom, Cờ Tỷ Phú, Undercover) triển khai Docker & Kubernetes, backend Flask + Socket.IO, giao diện Sunset Glassmorphism.',
    members: [
      { name: 'Thái Hoàng Nguyễn', email: 'student', role: 'Trưởng nhóm', avatar: 'TH', status: 'active' },
      { name: 'Trần Minh Huy', email: 'minhhuy@sv.edu.vn', role: 'Thành viên', avatar: 'MH', status: 'active' },
      { name: 'Lê Thu Hà', email: 'thuha@sv.edu.vn', role: 'Thành viên', avatar: 'LH', status: 'active' },
      { name: 'Lê Hoàng Nam', email: 'hoangnam@sv.edu.vn', role: 'Thành viên', avatar: 'HN', status: 'active' },
      { name: 'Phạm Thùy Dương', email: 'thuyduong@sv.edu.vn', role: 'Thành viên', avatar: 'TD', status: 'active' }
    ]
  },
  {
    id: 'PRJ-02',
    code: 'AI3201',
    name: 'Hệ thống Gợi ý Chơi cờ AI',
    courseId: 'AI3201',
    courseName: 'AI3201 · Trí tuệ nhân tạo',
    role: 'Thành viên',
    progress: 55,
    status: 'IN_PROGRESS',
    milestone: 'Đánh giá thuật toán Minimax Alpha-Beta',
    tasksLeft: 4,
    leaderUsername: 'minhhuy',
    leaderName: 'Trần Minh Huy',
    dueDate: '2026-12-15',
    description: 'Hệ thống phân tích thế cờ và gợi ý Top-3 nước đi tối ưu cho Cờ Vua & Cờ Caro bằng Minimax cắt tỉa Alpha-Beta, MCTS và Heuristic đa tiêu chí.',
    members: [
      { name: 'Trần Minh Huy', email: 'minhhuy@sv.edu.vn', role: 'Trưởng nhóm', avatar: 'MH', status: 'active' },
      { name: 'Thái Hoàng Nguyễn', email: 'student', role: 'Thành viên', avatar: 'TH', status: 'active' },
      { name: 'Nguyễn Khánh Linh', email: 'khanhlinh@sv.edu.vn', role: 'Thành viên', avatar: 'KL', status: 'active' },
      { name: 'Phạm Quang Minh', email: 'quangminh@sv.edu.vn', role: 'Thành viên', avatar: 'QM', status: 'active' },
      { name: 'Đỗ Anh Khoa', email: 'anhkhoa@sv.edu.vn', role: 'Thành viên', avatar: 'AK', status: 'active' }
    ]
  },
  {
    id: 'PRJ-03',
    code: 'ADV2104',
    name: 'Hệ thống Quản lý Sách',
    courseId: 'ADV2104',
    courseName: 'ADV2104 · Lập trình nâng cao',
    role: 'Thành viên',
    progress: 48,
    status: 'IN_PROGRESS',
    milestone: 'Hoàn thiện mượn trả & tìm kiếm sách',
    tasksLeft: 4,
    leaderUsername: 'thuha',
    leaderName: 'Lê Thu Hà',
    dueDate: '2026-12-18',
    description: 'Ứng dụng Quản lý Sách & Thư viện theo mô hình 3 tầng OOP (Entity - DAL - BUS - GUI), tìm kiếm đa tiêu chí, quản lý mượn trả và thống kê.',
    members: [
      { name: 'Lê Thu Hà', email: 'thuha@sv.edu.vn', role: 'Trưởng nhóm', avatar: 'LH', status: 'active' },
      { name: 'Thái Hoàng Nguyễn', email: 'student', role: 'Thành viên', avatar: 'TH', status: 'active' },
      { name: 'Lê Hoàng Nam', email: 'hoangnam@sv.edu.vn', role: 'Thành viên', avatar: 'HN', status: 'active' },
      { name: 'Vũ Bảo Anh', email: 'baoanh@sv.edu.vn', role: 'Thành viên', avatar: 'BA', status: 'active' },
      { name: 'Đặng Tuấn Kiệt', email: 'tuankiet@sv.edu.vn', role: 'Thành viên', avatar: 'TK', status: 'active' }
    ]
  }
];

export const DEFAULT_EPICS = [
  { key: 'BGO-100', name: 'Hạ tầng Cloud Kubernetes & WebSocket Đa người chơi', color: '#7C3AED', projectId: 'PRJ-01', summary: 'Docker, Kubernetes k8s/bgo-k8s.yaml, Health Check và phòng chơi Socket.IO.' },
  { key: 'BGO-120', name: 'Bộ 5 Board Games & Giao diện Sunset Glassmorphism', color: '#536DA8', projectId: 'PRJ-01', summary: 'Cờ Caro, Cờ Cá Ngựa, Gem Kingdom, Cờ Tỷ Phú, Undercover.' },
  { key: 'AI-200', name: 'Engine Tìm kiếm Nước đi & Hàm Đánh giá Thế cờ', color: '#059669', projectId: 'PRJ-02', summary: 'Minimax Alpha-Beta, MCTS và giải thích chiến thuật nước đi.' },
  { key: 'BK-300', name: 'Kiến trúc 3 tầng OOP & Nghiệp vụ Thư viện Sách', color: '#D97706', projectId: 'PRJ-03', summary: 'Quản lý sách, tác giả, độc giả, phiếu mượn trả và thống kê.' }
];

export const DEFAULT_SPRINTS = [
  { id: 'SPR-01', projectId: 'PRJ-01', name: 'Sprint 1', goal: 'Khởi tạo Flask + Socket.IO, Lobby và game Cờ Caro / Cờ Cá Ngựa.', startDate: '2026-10-01', endDate: '2026-10-18', status: 'COMPLETED', sequence: 1 },
  { id: 'SPR-02', projectId: 'PRJ-01', name: 'Sprint 2', goal: 'Hoàn thiện Gem Kingdom, Cờ Tỷ Phú và đóng gói Docker / Kubernetes.', startDate: '2026-10-19', endDate: '2026-11-15', status: 'ACTIVE', sequence: 2 },
  { id: 'SPR-03', projectId: 'PRJ-01', name: 'Sprint 3', goal: 'Game Undercover, Auto-scaling HPA & kiểm thử nghiệm thu.', startDate: '2026-11-16', endDate: '2026-12-05', status: 'FUTURE', sequence: 3 },
  { id: 'SPR-04', projectId: 'PRJ-02', name: 'Sprint 1', goal: 'Biểu diễn bàn cờ, sinh nước đi hợp lệ và Heuristic cơ bản.', startDate: '2026-10-01', endDate: '2026-10-18', status: 'COMPLETED', sequence: 1 },
  { id: 'SPR-05', projectId: 'PRJ-02', name: 'Sprint 2', goal: 'Tối ưu Minimax Alpha-Beta & API gợi ý Top-3 nước đi.', startDate: '2026-10-19', endDate: '2026-11-15', status: 'ACTIVE', sequence: 2 },
  { id: 'SPR-06', projectId: 'PRJ-02', name: 'Sprint 3', goal: 'Đánh giá ELO và trực quan hóa cây tìm kiếm AI.', startDate: '2026-11-16', endDate: '2026-12-10', status: 'FUTURE', sequence: 3 },
  { id: 'SPR-07', projectId: 'PRJ-03', name: 'Sprint 1', goal: 'Thiết kế lớp OOP (Entity-DAL-BUS) & lưu trữ CSDL sách.', startDate: '2026-10-01', endDate: '2026-10-18', status: 'COMPLETED', sequence: 1 },
  { id: 'SPR-08', projectId: 'PRJ-03', name: 'Sprint 2', goal: 'CRUD Sách, tìm kiếm tiếng Việt và luồng mượn trả.', startDate: '2026-10-19', endDate: '2026-11-15', status: 'ACTIVE', sequence: 2 },
  { id: 'SPR-09', projectId: 'PRJ-03', name: 'Sprint 3', goal: 'Thống kê sách quá hạn, xuất CSV & Unit Test hoàn chỉnh.', startDate: '2026-11-16', endDate: '2026-12-10', status: 'FUTURE', sequence: 3 }
];

export const DEFAULT_REPOSITORIES = [
  { id: 'REPO-01', projectId: 'PRJ-01', name: 'bgo-cloud-platform', description: 'Flask + Socket.IO Server, Docker multi-stage & Kubernetes manifests (k8s/bgo-k8s.yaml).', visibility: 'PRIVATE', mainLanguage: 'Python', defaultBranch: 'main', cloneUrl: 'https://github.com/Thaihoang2006/bgo-cloud-platform.git', providerType: 'GITHUB', starsCount: 18, forksCount: 4, branchesCount: 6, commitsCount: 54, pullRequestsCount: 3 },
  { id: 'REPO-02', projectId: 'PRJ-01', name: 'bgo-frontend-sunset', description: 'Giao diện sảnh chờ & 5 bàn chơi Board Games phong cách Sunset Glassmorphism.', visibility: 'PRIVATE', mainLanguage: 'JavaScript', defaultBranch: 'main', cloneUrl: 'https://github.com/Thaihoang2006/bgo-frontend-sunset.git', providerType: 'GITHUB', starsCount: 12, forksCount: 2, branchesCount: 4, commitsCount: 39, pullRequestsCount: 2 },
  { id: 'REPO-03', projectId: 'PRJ-02', name: 'chess-ai-recommender', description: 'Engine Minimax Alpha-Beta, MCTS & REST API gợi ý nước đi thông minh.', visibility: 'PRIVATE', mainLanguage: 'Python', defaultBranch: 'main', cloneUrl: 'https://github.com/Thaihoang2006/chess-ai-recommender.git', providerType: 'GITHUB', starsCount: 9, forksCount: 2, branchesCount: 5, commitsCount: 31, pullRequestsCount: 2 },
  { id: 'REPO-04', projectId: 'PRJ-03', name: 'book-management-oop', description: 'Hệ thống Quản lý Sách đa tầng OOP (Entity - DAL - BUS - GUI) + MySQL.', visibility: 'PRIVATE', mainLanguage: 'Java', defaultBranch: 'main', cloneUrl: 'https://github.com/Thaihoang2006/book-management-oop.git', providerType: 'GITHUB', starsCount: 7, forksCount: 1, branchesCount: 4, commitsCount: 27, pullRequestsCount: 1 }
];

export const DEFAULT_COMMITS = [
  { hash: 'b81c4d2', message: 'feat(k8s): BGO-101 manifest deployment, service & /health probe', author: 'Thái Hoàng Nguyễn', time: '15 phút trước', branch: 'feature/BGO-101-k8s', issue: 'BGO-101' },
  { hash: 'a9c3f10', message: 'feat(gem): BGO-103 thêm luật chọn đá quý & thẻ quý tộc Splendor', author: 'Lê Thu Hà', time: '35 phút trước', branch: 'feature/BGO-103-gem-kingdom', issue: 'BGO-103' },
  { hash: 'e4f5g6h', message: 'feat(tycoon): BGO-102 đồng bộ tung xúc xắc và mua ô đất qua Socket.IO', author: 'Trần Minh Huy', time: '1 giờ trước', branch: 'feature/BGO-102-tycoon', issue: 'BGO-102' },
  { hash: '9876abc', message: 'feat(ai): AI-201 tối ưu Move Ordering cho Minimax Alpha-Beta depth 5', author: 'Thái Hoàng Nguyễn', time: '3 giờ trước', branch: 'feature/AI-201-alphabeta', issue: 'AI-201' },
  { hash: '3456def', message: 'fix(book): BK-303 chuẩn hóa tìm kiếm tác giả tiếng Việt Unicode NFD', author: 'Đặng Tuấn Kiệt', time: 'Hôm qua', branch: 'bugfix/BK-303-search', issue: 'BK-303' }
];

export const DEFAULT_PULL_REQUESTS = [
  { id: 14, title: 'feat(gem): BGO-103 hoàn thiện luật chơi Gem Kingdom & quý tộc', author: 'Lê Thu Hà', branch: 'feature/BGO-103-gem-kingdom ➔ main', target: 'main', status: 'OPEN', issue: 'BGO-103', reviews: 'Chờ trưởng nhóm duyệt', updated: '2 giờ trước' },
  { id: 13, title: 'feat(ai): AI-202 hàm Heuristic đánh giá thế cờ & kiểm soát trung tâm', author: 'Nguyễn Khánh Linh', branch: 'feature/AI-202-heuristic ➔ main', target: 'main', status: 'MERGED', issue: 'AI-202', reviews: 'Đã duyệt', updated: '5 giờ trước' },
  { id: 12, title: 'feat(book): BK-302 nghiệp vụ Mượn - Trả sách & phí quá hạn', author: 'Vũ Bảo Anh', branch: 'feature/BK-302-borrow ➔ main', target: 'main', status: 'OPEN', issue: 'BK-302', reviews: 'Đang review', updated: 'Hôm qua' }
];

export const DEFAULT_MEMBERS = [
  { id: 'MEM-01', name: 'Thái Hoàng Nguyễn', username: 'student', email: 'thaihoang2006@gmail.com', role: 'LEADER', roleLabel: 'Nhóm trưởng (BGO) / Thành viên', project: 'PRJ-01 · BGO – Board Games Online', activeIssues: 4, status: 'Hoạt động', avatar: 'TH' },
  { id: 'MEM-02', name: 'Trần Minh Huy', username: 'minhhuy', email: 'minhhuy@sv.edu.vn', role: 'LEADER', roleLabel: 'Nhóm trưởng (AI) / Backend Dev', project: 'PRJ-02 · Hệ thống Gợi ý Chơi cờ AI', activeIssues: 3, status: 'Hoạt động', avatar: 'MH' },
  { id: 'MEM-03', name: 'Lê Thu Hà', username: 'thuha', email: 'thuha@sv.edu.vn', role: 'LEADER', roleLabel: 'Nhóm trưởng (Sách) / Fullstack', project: 'PRJ-03 · Hệ thống Quản lý Sách', activeIssues: 3, status: 'Hoạt động', avatar: 'LH' },
  { id: 'MEM-04', name: 'Lê Hoàng Nam', username: 'hoangnam', email: 'hoangnam@sv.edu.vn', role: 'MEMBER', roleLabel: 'Frontend & WebSocket Dev', project: 'PRJ-01 · BGO – Board Games Online', activeIssues: 3, status: 'Hoạt động', avatar: 'HN' },
  { id: 'MEM-05', name: 'Phạm Thùy Dương', username: 'thuyduong', email: 'thuyduong@sv.edu.vn', role: 'MEMBER', roleLabel: 'DevOps & QA Tester', project: 'PRJ-01 · BGO – Board Games Online', activeIssues: 2, status: 'Hoạt động', avatar: 'TD' }
];

export const DEFAULT_TASKS = [
  { id: 'TASK-BGO-S1-1', issueKey: 'BGO-098', issueType: 'STORY', epicKey: 'BGO-100', sprintId: 'SPR-01', storyPoints: 5, reporter: 'Thái Hoàng Nguyễn', title: 'Khởi tạo Flask + Socket.IO Server và sảnh chờ (Lobby)', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-10-10', priority: 'high', status: 'DONE', assignedTo: 'Thái Hoàng Nguyễn', repo: 'bgo-cloud-platform', branch: 'feature/BGO-098-lobby', description: 'Thiết lập kết nối Socket.IO phòng chơi theo Room ID và tạo giao diện Sunset Glassmorphism.', checklist: [{ text: 'Tạo phòng và tham gia phòng qua mã 6 ký tự', done: true }] },
  { id: 'TASK-BGO-S1-2', issueKey: 'BGO-099', issueType: 'STORY', epicKey: 'BGO-120', sprintId: 'SPR-01', storyPoints: 5, reporter: 'Thái Hoàng Nguyễn', title: 'Hoàn thiện game Cờ Caro (Gomoku) & Cờ Cá Ngựa (Ludo)', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-10-17', priority: 'high', status: 'DONE', assignedTo: 'Trần Minh Huy', repo: 'bgo-frontend-sunset', branch: 'feature/BGO-099-caro-ludo', description: 'Xử lý luật thắng 5 quân liên tiếp và tung xúc xắc Ludo real-time.', checklist: [{ text: 'Đồng bộ lượt đánh & phát hiện người thắng', done: true }] },

  { id: 'TSK-101', issueKey: 'BGO-101', issueType: 'TASK', epicKey: 'BGO-100', sprintId: 'SPR-02', storyPoints: 5, reporter: 'Thái Hoàng Nguyễn', title: 'Thiết kế Kubernetes Deployment, Service & /health check', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-10-25', priority: 'high', status: 'DONE', assignedTo: 'Thái Hoàng Nguyễn', repo: 'bgo-cloud-platform', branch: 'feature/BGO-101-k8s', description: 'Viết manifest k8s/bgo-k8s.yaml cho cụm Pod Flask-SocketIO, gắn liveness/readiness probe /health.', checklist: [{ text: 'Viết Deployment 2 replicas', done: true }, { text: 'Kiểm thử endpoint /health trả HTTP 200', done: true }] },
  { id: 'TSK-102', issueKey: 'BGO-102', issueType: 'STORY', epicKey: 'BGO-120', sprintId: 'SPR-02', storyPoints: 8, reporter: 'Thái Hoàng Nguyễn', title: 'Đồng bộ WebSocket bàn chơi Cờ Tỷ Phú (Property Tycoon)', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-11-05', priority: 'urgent', status: 'DOING', assignedTo: 'Trần Minh Huy', repo: 'bgo-cloud-platform', branch: 'feature/BGO-102-tycoon', description: 'Xử lý tung xúc xắc, mua ô đất, thu tiền thuê và phát sóng trạng thái bàn chơi qua Socket.IO.', checklist: [{ text: 'Xử lý lượt đi và qua ô Bắt đầu +200$', done: true }, { text: 'Cơ chế đấu giá đất & thế chấp', done: false }] },
  { id: 'TSK-103', issueKey: 'BGO-103', issueType: 'STORY', epicKey: 'BGO-120', sprintId: 'SPR-02', storyPoints: 5, reporter: 'Thái Hoàng Nguyễn', title: 'Xây dựng logic Gem Kingdom (Splendor) & kho đá quý', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-11-08', priority: 'high', status: 'IN_REVIEW', assignedTo: 'Lê Thu Hà', repo: 'bgo-frontend-sunset', branch: 'feature/BGO-103-gem-kingdom', description: 'Cài đặt kiểm tra ngân hàng 5 loại đá quý, đặt thẻ phát triển cấp 1-3 và kích hoạt thẻ quý tộc.', checklist: [{ text: 'Lấy tối đa 3 gem khác màu hoặc 2 gem cùng màu', done: true }, { text: 'Kiểm tra điều kiện nhận Noble card', done: true }] },
  { id: 'TSK-104', issueKey: 'BGO-104', issueType: 'BUG', epicKey: 'BGO-100', sprintId: 'SPR-02', storyPoints: 3, reporter: 'Thái Hoàng Nguyễn', title: 'Sửa lỗi mất đồng bộ khi người chơi reconnect vào phòng Caro', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-11-04', priority: 'urgent', status: 'TESTING', assignedTo: 'Lê Hoàng Nam', repo: 'bgo-cloud-platform', branch: 'bugfix/BGO-104-reconnect', description: 'Khôi phục lại state bàn cờ 15x15 và lượt đánh khi Socket.IO tái kết nối sang Pod khác trên Kubernetes.', checklist: [{ text: 'Lưu room snapshot vào shared cache/SQLite', done: true }, { text: 'Test F5 trình duyệt giữa trận không mất quân cờ', done: false }] },
  { id: 'TSK-105', issueKey: 'BGO-105', issueType: 'TASK', epicKey: 'BGO-100', sprintId: 'SPR-02', storyPoints: 3, reporter: 'Thái Hoàng Nguyễn', title: 'Tối ưu Dockerfile Multi-stage & Docker Compose MySQL', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-11-12', priority: 'medium', status: 'TODO', assignedTo: 'Phạm Thùy Dương', repo: 'bgo-cloud-platform', branch: 'feature/BGO-105-docker', description: 'Giảm dung lượng image Flask xuống dưới 180MB và cấu hình healthcheck MySQL trong docker-compose.yml.', checklist: [{ text: 'Tách build stage với python:3.11-slim', done: false }] },
  { id: 'TSK-108', issueKey: 'BGO-108', issueType: 'BUG', epicKey: 'BGO-120', sprintId: 'SPR-02', storyPoints: 2, reporter: 'Lê Thu Hà', title: 'Sửa lỗi hiển thị điểm thẻ trên giao diện mobile Sunset Glassmorphism', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-11-09', priority: 'medium', status: 'REWORK', assignedTo: 'Lê Hoàng Nam', repo: 'bgo-frontend-sunset', branch: 'bugfix/BGO-108-mobile-ui', description: 'Thẻ bài Gem Kingdom bị tràn viền ở màn hình nhỏ < 390px; đã review yêu cầu chỉnh lại grid responsive.', checklist: [{ text: 'Thu gọn padding card trên màn hình điện thoại', done: false }] },

  { id: 'TSK-106', issueKey: 'BGO-106', issueType: 'STORY', epicKey: 'BGO-120', sprintId: 'SPR-03', storyPoints: 5, reporter: 'Thái Hoàng Nguyễn', title: 'Xây dựng chế độ Undercover (Bỏ phiếu & vai trò ẩn)', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-11-28', priority: 'medium', status: 'TODO', assignedTo: 'Lê Hoàng Nam', repo: 'bgo-cloud-platform', branch: 'feature/BGO-106-undercover', description: 'Chia từ khóa Civilian/Undercover/Mr.White và đếm phiếu loại người chơi theo vòng.', checklist: [] },
  { id: 'TSK-107', issueKey: 'BGO-107', issueType: 'TASK', epicKey: 'BGO-100', sprintId: 'SPR-03', storyPoints: 5, reporter: 'Thái Hoàng Nguyễn', title: 'Cấu hình Horizontal Pod Autoscaler (HPA) cho Kubernetes', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-12-02', priority: 'high', status: 'TODO', assignedTo: 'Thái Hoàng Nguyễn', repo: 'bgo-cloud-platform', branch: 'feature/BGO-107-hpa', description: 'Tự động scale từ 2 lên 5 Pod khi CPU vượt 70%.', checklist: [] },
  { id: 'TSK-109', issueKey: 'BGO-109', issueType: 'TASK', epicKey: 'BGO-100', sprintId: '', storyPoints: 3, reporter: 'Thái Hoàng Nguyễn', title: 'Tích hợp GitHub Actions CI/CD tự động build & push Docker image', courseName: 'CLD301 · Điện toán đám mây', projectName: 'BGO – Board Games Online', projectId: 'PRJ-01', dueDate: '2026-12-10', priority: 'low', status: 'TODO', assignedTo: 'Phạm Thùy Dương', repo: 'bgo-cloud-platform', branch: 'feature/BGO-109-cicd', description: 'Pipeline chạy pytest và đẩy Docker image lên Docker Hub mỗi khi merge main.', checklist: [] },

  { id: 'TSK-204', issueKey: 'AI-204', issueType: 'STORY', epicKey: 'AI-200', sprintId: 'SPR-04', storyPoints: 5, reporter: 'Trần Minh Huy', title: 'Khởi tạo bộ sinh nước đi hợp lệ & kiểm tra chiếu hết', courseName: 'AI3201 · Trí tuệ nhân tạo', projectName: 'Hệ thống Gợi ý Chơi cờ AI', projectId: 'PRJ-02', dueDate: '2026-10-16', priority: 'high', status: 'DONE', assignedTo: 'Trần Minh Huy', repo: 'chess-ai-recommender', branch: 'feature/AI-204-movegen', description: 'Hỗ trợ đầy đủ nhập thành, bắt tốt qua đường và phong cấp.', checklist: [{ text: 'Pass 100% Perft test độ sâu 3', done: true }] },
  { id: 'TSK-201', issueKey: 'AI-201', issueType: 'STORY', epicKey: 'AI-200', sprintId: 'SPR-05', storyPoints: 8, reporter: 'Trần Minh Huy', title: 'Cài đặt thuật toán Minimax cắt tỉa Alpha-Beta độ sâu 5', courseName: 'AI3201 · Trí tuệ nhân tạo', projectName: 'Hệ thống Gợi ý Chơi cờ AI', projectId: 'PRJ-02', dueDate: '2026-11-05', priority: 'high', status: 'DOING', assignedTo: 'Thái Hoàng Nguyễn', repo: 'chess-ai-recommender', branch: 'feature/AI-201-alphabeta', description: 'Áp dụng Move Ordering (MVV-LVA) để tăng tỉ lệ cắt nhánh Alpha-Beta giảm 60% thời gian suy nghĩ.', checklist: [{ text: 'Cài đặt Alpha-Beta pruning cơ bản', done: true }, { text: 'Tối ưu Transposition Table Zobrist Hash', done: false }] },
  { id: 'TSK-202', issueKey: 'AI-202', issueType: 'TASK', epicKey: 'AI-200', sprintId: 'SPR-05', storyPoints: 5, reporter: 'Trần Minh Huy', title: 'Xây dựng hàm Heuristic đánh giá thế cờ & kiểm soát trung tâm', courseName: 'AI3201 · Trí tuệ nhân tạo', projectName: 'Hệ thống Gợi ý Chơi cờ AI', projectId: 'PRJ-02', dueDate: '2026-11-07', priority: 'high', status: 'IN_REVIEW', assignedTo: 'Nguyễn Khánh Linh', repo: 'chess-ai-recommender', branch: 'feature/AI-202-heuristic', description: 'Tính điểm vật chất quân cờ, Piece-Square Table và độ an toàn của Vua.', checklist: [{ text: 'Cân bằng trọng số tàn cuộc & khai cuộc', done: true }] },
  { id: 'TSK-203', issueKey: 'AI-203', issueType: 'TASK', epicKey: 'AI-200', sprintId: 'SPR-05', storyPoints: 3, reporter: 'Trần Minh Huy', title: 'API trả về Top 3 nước đi gợi ý kèm điểm đánh giá', courseName: 'AI3201 · Trí tuệ nhân tạo', projectName: 'Hệ thống Gợi ý Chơi cờ AI', projectId: 'PRJ-02', dueDate: '2026-11-10', priority: 'medium', status: 'TESTING', assignedTo: 'Phạm Quang Minh', repo: 'chess-ai-recommender', branch: 'feature/AI-203-top3-api', description: 'Endpoint REST trả về 3 phương án tốt nhất cùng đánh giá lợi thế (+/- điểm).', checklist: [{ text: 'Kiểm thử thời gian phản hồi < 1.2s', done: false }] },
  { id: 'TSK-205', issueKey: 'AI-205', issueType: 'TASK', epicKey: 'AI-200', sprintId: 'SPR-05', storyPoints: 3, reporter: 'Trần Minh Huy', title: 'Giao diện gợi ý nước đi trực quan bằng mũi tên trên bàn cờ', courseName: 'AI3201 · Trí tuệ nhân tạo', projectName: 'Hệ thống Gợi ý Chơi cờ AI', projectId: 'PRJ-02', dueDate: '2026-11-12', priority: 'medium', status: 'TODO', assignedTo: 'Đỗ Anh Khoa', repo: 'chess-ai-recommender', branch: 'feature/AI-205-hint-ui', description: 'Vẽ mũi tên SVG màu xanh/vàng theo mức điểm của Top 3 nước đi AI.', checklist: [] },
  { id: 'TSK-206', issueKey: 'AI-206', issueType: 'STORY', epicKey: 'AI-200', sprintId: 'SPR-06', storyPoints: 5, reporter: 'Trần Minh Huy', title: 'Tích hợp Monte Carlo Tree Search (MCTS) cho cờ Caro 15x15', courseName: 'AI3201 · Trí tuệ nhân tạo', projectName: 'Hệ thống Gợi ý Chơi cờ AI', projectId: 'PRJ-02', dueDate: '2026-12-05', priority: 'medium', status: 'TODO', assignedTo: 'Thái Hoàng Nguyễn', repo: 'chess-ai-recommender', branch: 'feature/AI-206-mcts', description: 'So sánh tỷ lệ thắng giữa Alpha-Beta và MCTS ở 1000 lượt mô phỏng.', checklist: [] },

  { id: 'TSK-300', issueKey: 'BK-300', issueType: 'TASK', epicKey: 'BK-300', sprintId: 'SPR-07', storyPoints: 5, reporter: 'Lê Thu Hà', title: 'Thiết kế các lớp Entity, DAL, BUS và kết nối JDBC MySQL', courseName: 'ADV2104 · Lập trình nâng cao', projectName: 'Hệ thống Quản lý Sách', projectId: 'PRJ-03', dueDate: '2026-10-16', priority: 'high', status: 'DONE', assignedTo: 'Lê Thu Hà', repo: 'book-management-oop', branch: 'feature/BK-300-oop-layers', description: 'Phân tách rõ trách nhiệm 3 tầng, áp dụng Interface Generic Repository.', checklist: [{ text: 'Tạo Book, Author, Reader, BorrowTicket entities', done: true }] },
  { id: 'TSK-301', issueKey: 'BK-301', issueType: 'STORY', epicKey: 'BK-300', sprintId: 'SPR-08', storyPoints: 5, reporter: 'Lê Thu Hà', title: 'Xây dựng module CRUD Sách, Thể loại và kiểm tra mã ISBN', courseName: 'ADV2104 · Lập trình nâng cao', projectName: 'Hệ thống Quản lý Sách', projectId: 'PRJ-03', dueDate: '2026-11-06', priority: 'high', status: 'DOING', assignedTo: 'Thái Hoàng Nguyễn', repo: 'book-management-oop', branch: 'feature/BK-301-crud-book', description: 'Thêm/sửa/xóa đầu sách, validate định dạng ISBN-13 và xử lý Custom Exception.', checklist: [{ text: 'Validate ISBN-13 & năm xuất bản hợp lệ', done: true }, { text: 'Unit Test BookService CRUD', done: false }] },
  { id: 'TSK-302', issueKey: 'BK-302', issueType: 'STORY', epicKey: 'BK-300', sprintId: 'SPR-08', storyPoints: 5, reporter: 'Lê Thu Hà', title: 'Nghiệp vụ Mượn - Trả sách và tính phí phạt quá hạn', courseName: 'ADV2104 · Lập trình nâng cao', projectName: 'Hệ thống Quản lý Sách', projectId: 'PRJ-03', dueDate: '2026-11-08', priority: 'high', status: 'IN_REVIEW', assignedTo: 'Vũ Bảo Anh', repo: 'book-management-oop', branch: 'feature/BK-302-borrow-return', description: 'Kiểm tra số lượng tồn kho sách khi mượn, tự động trừ kho và tính tiền phạt theo ngày trễ.', checklist: [{ text: 'Cập nhật tồn kho nguyên tử trong transaction', done: true }] },
  { id: 'TSK-303', issueKey: 'BK-303', issueType: 'BUG', epicKey: 'BK-300', sprintId: 'SPR-08', storyPoints: 3, reporter: 'Lê Thu Hà', title: 'Sửa lỗi tìm kiếm tiếng Việt có dấu theo tên tác giả', courseName: 'ADV2104 · Lập trình nâng cao', projectName: 'Hệ thống Quản lý Sách', projectId: 'PRJ-03', dueDate: '2026-11-09', priority: 'medium', status: 'TESTING', assignedTo: 'Đặng Tuấn Kiệt', repo: 'book-management-oop', branch: 'bugfix/BK-303-search-vi', description: 'Chuẩn hóa Unicode NFD khi tìm kiếm không phân biệt hoa thường và dấu tiếng Việt.', checklist: [{ text: 'Test tìm "Nguyen Nhat Anh" khớp "Nguyễn Nhật Ánh"', done: true }] },
  { id: 'TSK-304', issueKey: 'BK-304', issueType: 'TASK', epicKey: 'BK-300', sprintId: 'SPR-08', storyPoints: 3, reporter: 'Lê Thu Hà', title: 'Quản lý thẻ độc giả & giới hạn số sách đang mượn', courseName: 'ADV2104 · Lập trình nâng cao', projectName: 'Hệ thống Quản lý Sách', projectId: 'PRJ-03', dueDate: '2026-11-12', priority: 'medium', status: 'TODO', assignedTo: 'Lê Hoàng Nam', repo: 'book-management-oop', branch: 'feature/BK-304-reader-limit', description: 'Mỗi độc giả được mượn tối đa 5 cuốn sách cùng lúc.', checklist: [] },
  { id: 'TSK-305', issueKey: 'BK-305', issueType: 'TASK', epicKey: 'BK-300', sprintId: 'SPR-09', storyPoints: 5, reporter: 'Lê Thu Hà', title: 'Thống kê Top sách mượn nhiều & xuất báo cáo CSV', courseName: 'ADV2104 · Lập trình nâng cao', projectName: 'Hệ thống Quản lý Sách', projectId: 'PRJ-03', dueDate: '2026-12-06', priority: 'low', status: 'TODO', assignedTo: 'Thái Hoàng Nguyễn', repo: 'book-management-oop', branch: 'feature/BK-305-export-csv', description: 'Xuất file UTF-8 BOM CSV mở chuẩn tiếng Việt trên Excel.', checklist: [] }
];

export const DEFAULT_INITIATIVES = [
  { id: 'INIT-01', projectId: 'PRJ-01', name: 'Triển khai 5 Game & Hạ tầng Docker/Kubernetes BGO', goal: 'Hoàn thiện 5 tựa game Board Games Online (Caro, Cá Ngựa, Gem Kingdom, Cờ Tỷ Phú, Undercover) chạy ổn định trên Kubernetes với /health & HPA.', status: 'ACTIVE', targetDate: '2026-12-20', linkedIssueKeys: ['BGO-101', 'BGO-102', 'BGO-103', 'BGO-104'] },
  { id: 'INIT-02', projectId: 'PRJ-01', name: 'Tối ưu CI/CD & Tự động hóa kiểm thử', goal: 'Chuẩn hóa quy trình duyệt nhiệm vụ từng bước và tự động kiểm tra container image.', status: 'PLANNED', targetDate: '2026-12-30', linkedIssueKeys: ['BGO-105', 'BGO-107'] },
  { id: 'INIT-03', projectId: 'PRJ-02', name: 'Engine Gợi ý Nước đi AI Alpha-Beta & MCTS', goal: 'Đạt độ sâu tìm kiếm Alpha-Beta 5 nước < 1.2s và tích hợp giao diện mũi tên trực quan.', status: 'ACTIVE', targetDate: '2026-12-15', linkedIssueKeys: ['AI-201', 'AI-202', 'AI-203'] },
  { id: 'INIT-04', projectId: 'PRJ-03', name: 'Kiến trúc 3 tầng OOP Quản lý Sách', goal: 'Hoàn thiện CRUD sách, nghiệp vụ mượn trả quá hạn và báo cáo CSV.', status: 'ACTIVE', targetDate: '2026-12-18', linkedIssueKeys: ['BK-301', 'BK-302', 'BK-303'] }
];

export const DEFAULT_NOTIFICATIONS = [
  {
    id: 'NTF-01',
    category: 'REVIEW',
    title: 'Yêu cầu phê duyệt mới: BGO-103',
    titleEn: 'New approval request: BGO-103',
    desc: 'Lê Thu Hà đã nộp nhánh feature/BGO-103-gem-kingdom chờ Nhóm trưởng kiểm tra và duyệt.',
    messageEn: 'Le Thu Ha submitted branch feature/BGO-103-gem-kingdom for team leader review.',
    time: '15 phút trước',
    timeEn: '15 mins ago',
    unread: true,
    issueKey: 'BGO-103',
  },
  {
    id: 'NTF-02',
    category: 'TASK',
    title: 'Sắp đến hạn: BGO-104 Reconnect Caro',
    titleEn: 'Due soon: BGO-104 Reconnect Caro',
    desc: 'Công việc đang ở bước Kiểm thử, hạn hoàn thành 2026-11-04.',
    messageEn: 'Task is currently in QA Testing, due on 2026-11-04.',
    time: '1 giờ trước',
    timeEn: '1 hour ago',
    unread: true,
    issueKey: 'BGO-104',
  },
  {
    id: 'NTF-03',
    category: 'GIT',
    title: 'Pull Request #14 vừa được cập nhật',
    titleEn: 'Pull Request #14 updated',
    desc: 'Nhánh feature/BGO-103-gem-kingdom có 2 commit mới sẵn sàng review.',
    messageEn: 'Branch feature/BGO-103-gem-kingdom has 2 new commits ready for review.',
    time: '2 giờ trước',
    timeEn: '2 hours ago',
    unread: true,
    repoId: 'REPO-02',
  },
  {
    id: 'NTF-04',
    category: 'REVIEW',
    title: 'Cần sửa lại: BGO-108 Mobile UI',
    titleEn: 'Rework needed: BGO-108 Mobile UI',
    desc: 'Người duyệt đã gửi góp ý chỉnh sửa layout thẻ Gem Kingdom dưới 390px.',
    messageEn: 'Reviewer requested layout fixes for Gem Kingdom cards below 390px.',
    time: 'Hôm qua',
    timeEn: 'Yesterday',
    unread: false,
    issueKey: 'BGO-108',
  },
  {
    id: 'NTF-05',
    category: 'TASK',
    title: 'AI-202 đã vượt qua kiểm tra tiến độ',
    titleEn: 'AI-202 passed progress check',
    desc: 'Nguyễn Khánh Linh đã gửi yêu cầu duyệt cho hàm Heuristic thế cờ.',
    messageEn: 'Nguyen Khanh Linh submitted an approval request for the board Heuristic function.',
    time: 'Hôm qua',
    timeEn: 'Yesterday',
    unread: false,
    issueKey: 'AI-202',
  },
];

export const DEFAULT_CALENDAR_EVENTS = [
  { id: 'EVT-01', title: 'Demo Docker & Kubernetes BGO giữa kỳ', type: 'deadline', date: '2026-11-05', time: '09:00', location: 'Phòng Lab Cloud B2-405' },
  { id: 'EVT-02', title: 'Họp nhóm BGO Review Sprint 2', type: 'meeting', date: '2026-11-08', time: '20:00', location: 'Google Meet' },
  { id: 'EVT-03', title: 'Báo cáo tiến độ AI Minimax Alpha-Beta', type: 'class', date: '2026-11-10', time: '13:30', location: 'Giảng đường A1-302' },
  { id: 'EVT-04', title: 'Kiểm tra giữa kỳ kiến trúc OOP Quản lý Sách', type: 'deadline', date: '2026-11-12', time: '09:00', location: 'Phòng máy B1-204' }
];

export const DEFAULT_MESSAGES = {
  'PRJ-01': [
    { author: 'Thái Hoàng Nguyễn', time: '09:10', text: 'Cả nhóm kiểm tra lại manifest k8s/bgo-k8s.yaml và test /health trước buổi demo Cloud nhé!', outgoing: true },
    { author: 'Trần Minh Huy', time: '09:15', text: 'Mình đang hoàn tất BGO-102 Cờ Tỷ Phú Socket.IO, xong sẽ nộp duyệt ngay.', outgoing: false },
    { author: 'Lê Thu Hà', time: '09:20', text: 'Mình đã gửi BGO-103 Gem Kingdom sang cột Chờ duyệt rồi đó nhóm trưởng.', outgoing: false }
  ],
  'PRJ-02': [
    { author: 'Trần Minh Huy', time: '14:05', text: 'Nhóm Trí tuệ nhân tạo chú ý benchmark tốc độ Alpha-Beta depth 5 dưới 1.2s nhé.', outgoing: false },
    { author: 'Thái Hoàng Nguyễn', time: '14:12', text: 'Ok Huy, mình đang thêm Zobrist Hash để giảm số node duyệt.', outgoing: true }
  ],
  'PRJ-03': [
    { author: 'Lê Thu Hà', time: '10:30', text: 'Mọi người bám đúng phân tầng Entity - DAL - BUS khi làm CRUD Sách & Mượn trả nhé.', outgoing: false },
    { author: 'Thái Hoàng Nguyễn', time: '10:35', text: 'Mình đang hoàn thiện kiểm tra ISBN-13 cho module Quản lý Sách.', outgoing: true }
  ]
};
