package com.example.jiraiya.rest.impl;

import com.example.jiraiya.rest.HomeRest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@RestController
public class HomeRestImpl implements HomeRest {

    /**
     * Giao diện chính của ứng dụng: TeamFlow UI (từ static/index.html)
     */
    @Override
    @GetMapping(value = "/", produces = "text/html;charset=UTF-8")
    public String home() {
        try {
            ClassPathResource resource = new ClassPathResource("static/index.html");
            return StreamUtils.copyToString(resource.getInputStream(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            return rbacDemoPage();
        }
    }

    /**
     * Trang Demo & Kiểm thử Phân quyền Spring Security RBAC cho ClassInfo
     */
    @Override
    @GetMapping(value = "/rbac-demo", produces = "text/html;charset=UTF-8")
    public String rbacDemoPage() {
        return """
            <!DOCTYPE html>
            <html lang="vi">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Hệ Thống Demo - Quản Lý Sinh Viên & Phân Quyền RBAC</title>
                <style>
                    :root {
                        --primary: #2563eb;
                        --primary-hover: #1d4ed8;
                        --green: #15803d;
                        --green-hover: #166534;
                        --red: #dc2626;
                        --yellow: #d97706;
                        --border: #e2e8f0;
                        --bg: #f8fafc;
                        --card: #ffffff;
                        --text: #0f172a;
                        --muted: #64748b;
                    }
                    * { box-sizing: border-box; }
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        background-color: var(--bg);
                        color: var(--text);
                        margin: 0;
                        padding: 20px 20px 60px;
                    }
                    .container {
                        max-width: 1180px;
                        margin: 0 auto;
                    }

                    /* Header */
                    .header {
                        text-align: center;
                        margin-bottom: 20px;
                    }
                    .header h1 {
                        font-size: 28px;
                        color: #1e3a8a;
                        margin: 0 0 6px 0;
                        font-weight: 800;
                    }
                    .header p {
                        margin: 0;
                        font-size: 14px;
                        color: var(--muted);
                        font-weight: 500;
                    }

                    /* ROLE SWITCHER BAR (Thanh đổi vai trò thử nghiệm) */
                    .role-bar {
                        background: #ffffff;
                        border: 2px solid #3b82f6;
                        border-radius: 12px;
                        padding: 14px 20px;
                        margin-bottom: 22px;
                        box-shadow: 0 4px 6px -1px rgba(0,0,0,0.07);
                        display: flex;
                        flex-wrap: wrap;
                        align-items: center;
                        justify-content: space-between;
                        gap: 12px;
                    }
                    .role-title {
                        font-weight: 700;
                        font-size: 15px;
                        color: #1e293b;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }
                    .role-buttons {
                        display: flex;
                        gap: 8px;
                        flex-wrap: wrap;
                    }
                    .btn-role {
                        padding: 8px 14px;
                        border-radius: 8px;
                        font-size: 13.5px;
                        font-weight: 600;
                        border: 1px solid #cbd5e1;
                        background: #f8fafc;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: 6px;
                        transition: all 0.2s;
                    }
                    .btn-role:hover { background: #e2e8f0; }
                    .btn-role.active {
                        color: #fff;
                        border-color: transparent;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.15);
                    }
                    .btn-role.active.admin { background: #dc2626; }
                    .btn-role.active.lecturer { background: #d97706; }
                    .btn-role.active.student { background: #16a34a; }
                    .btn-role.active.guest { background: #64748b; }

                    .role-badge {
                        display: inline-block;
                        padding: 4px 10px;
                        border-radius: 6px;
                        font-size: 12px;
                        font-weight: 700;
                    }
                    .role-desc {
                        font-size: 13px;
                        color: #475569;
                        width: 100%;
                        background: #f1f5f9;
                        padding: 8px 12px;
                        border-radius: 6px;
                        margin-top: 4px;
                        display: flex;
                        justify-content: space-between;
                    }

                    /* TAB NAVIGATION */
                    .tabs {
                        display: flex;
                        gap: 10px;
                        margin-bottom: 20px;
                        border-bottom: 2px solid #e2e8f0;
                    }
                    .tab-btn {
                        padding: 10px 18px;
                        font-size: 15px;
                        font-weight: 700;
                        border: none;
                        background: none;
                        cursor: pointer;
                        color: #64748b;
                        border-bottom: 3px solid transparent;
                        margin-bottom: -2px;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }
                    .tab-btn.active {
                        color: var(--primary);
                        border-bottom-color: var(--primary);
                    }

                    /* ALERT / NOTIFICATION BOX */
                    .alert-box {
                        display: none;
                        padding: 14px 18px;
                        border-radius: 8px;
                        margin-bottom: 18px;
                        font-size: 14px;
                        font-weight: 600;
                        align-items: center;
                        gap: 10px;
                        animation: fadeIn 0.3s;
                    }
                    @keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
                    .alert-box.danger {
                        background: #fee2e2;
                        color: #991b1b;
                        border: 1px solid #f87171;
                        display: flex;
                    }
                    .alert-box.success {
                        background: #dcfce7;
                        color: #166534;
                        border: 1px solid #86efac;
                        display: flex;
                    }

                    /* CARDS & GRIDS */
                    .main-grid {
                        display: grid;
                        grid-template-columns: 360px 1fr;
                        gap: 22px;
                        align-items: start;
                    }
                    @media (max-width: 900px) {
                        .main-grid { grid-template-columns: 1fr; }
                    }
                    .card {
                        background: var(--card);
                        border: 1px solid var(--border);
                        border-radius: 12px;
                        padding: 20px;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.04);
                    }
                    .card-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 16px;
                    }
                    .card-title {
                        font-size: 17px;
                        font-weight: 700;
                        margin: 0;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }

                    /* FORMS */
                    .form-group { margin-bottom: 14px; }
                    .form-group label {
                        display: block;
                        font-size: 13px;
                        font-weight: 600;
                        color: #1e293b;
                        margin-bottom: 5px;
                    }
                    .form-control {
                        width: 100%;
                        padding: 8px 12px;
                        font-size: 14px;
                        border: 1px solid #cbd5e1;
                        border-radius: 8px;
                        outline: none;
                    }
                    .form-control:focus { border-color: var(--primary); }
                    .btn-submit {
                        width: 100%;
                        background: var(--primary);
                        color: #ffffff;
                        border: none;
                        padding: 10px;
                        font-size: 14px;
                        font-weight: 600;
                        border-radius: 8px;
                        cursor: pointer;
                        margin-top: 6px;
                    }
                    .btn-submit:hover { background: var(--primary-hover); }

                    /* TABLES */
                    .data-table {
                        width: 100%;
                        border-collapse: collapse;
                        font-size: 13.5px;
                    }
                    .data-table th {
                        background-color: #f8fafc;
                        color: #475569;
                        font-weight: 600;
                        text-align: left;
                        padding: 10px 12px;
                        border-bottom: 2px solid var(--border);
                    }
                    .data-table td {
                        padding: 10px 12px;
                        border-bottom: 1px solid var(--border);
                        color: #1e293b;
                    }
                    .data-table tr:hover td { background-color: #f8fafc; }
                    .badge {
                        display: inline-block;
                        background: #eff6ff;
                        color: #1d4ed8;
                        padding: 3px 8px;
                        border-radius: 6px;
                        font-size: 12px;
                        font-weight: 600;
                    }
                    .btn-action {
                        background: none;
                        border: none;
                        cursor: pointer;
                        font-size: 15px;
                        padding: 4px 6px;
                        border-radius: 4px;
                    }
                    .btn-action:hover { background: #f1f5f9; }
                    .tab-content { display: none; }
                    .tab-content.active { display: block; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎓 Hệ Thống Demo - Quản Lý Sinh Viên & Phân Quyền RBAC</h1>
                        <p>TeamFlow Core • Spring Boot + Spring Security + Hibernate Generic DAO + MySQL (Cổng 8080)</p>
                    </div>

                    <!-- THANH ĐỔI VAI TRÒ THỬ NGHIỆM TRỰC QUAN -->
                    <div class="role-bar">
                        <div class="role-title">
                            <span>👤 Vai trò đang giả lập:</span>
                            <span id="current-role-badge" class="role-badge" style="background: #fee2e2; color: #b91c1c;">ADMIN (Quản trị viên)</span>
                        </div>
                        <div class="role-buttons">
                            <button class="btn-role active admin" onclick="switchRole('admin')">🔴 Admin (admin123)</button>
                            <button class="btn-role" onclick="switchRole('lecturer')">🟡 Giảng viên (lecturer123)</button>
                            <button class="btn-role" onclick="switchRole('student')">🟢 Sinh viên (student123)</button>
                            <button class="btn-role" onclick="switchRole('guest')">⚪ Khách (Không đăng nhập)</button>
                        </div>
                        <div class="role-desc" id="role-description">
                            <span><strong>Quyền hạn hiện tại:</strong> Được phép Tạo, Sửa, và Xóa tất cả dữ liệu.</span>
                            <span style="color: #64748b;">Header: <code id="auth-code">Basic YWRtaW46YWRtaW4xMjM=</code></span>
                        </div>
                    </div>

                    <!-- THÔNG BÁO KẾT QUẢ PHÂN QUYỀN (HIỆN KHI 200 HOẶC 403 FORBIDDEN) -->
                    <div id="alert-box" class="alert-box">
                        <span id="alert-icon">ℹ️</span>
                        <span id="alert-message">Nội dung thông báo</span>
                    </div>

                    <!-- TABS ĐIỀU HƯỚNG -->
                    <div class="tabs">
                        <button class="tab-btn active" onclick="switchTab('classinfo-tab', this)">
                            🛡️ Thử Nghiệm Phân Quyền (ClassInfo API)
                        </button>
                        <button class="tab-btn" onclick="switchTab('student-tab', this)">
                            👨‍🎓 Quản Lý Sinh Viên (Bài 1 & 2)
                        </button>
                    </div>

                    <!-- ================= TAB 1: DEMO PHÂN QUYỀN CLASS INFO ================= -->
                    <div id="classinfo-tab" class="tab-content active">
                        <div class="main-grid">
                            <!-- FORM THÊM LỚP HỌC -->
                            <div class="card">
                                <div class="card-header">
                                    <h2 class="card-title">➕ Tạo Lớp Học Mới</h2>
                                </div>
                                <div style="font-size: 12.5px; color: #64748b; margin-bottom: 12px;">
                                    📌 <em>Quy tắc phân quyền:</em> Chỉ <strong>ADMIN</strong> hoặc <strong>GIẢNG VIÊN</strong> mới được tạo. <strong>Sinh viên</strong> bấm sẽ bị chặn 403!
                                </div>
                                <form id="class-form" onsubmit="handleCreateClass(event)">
                                    <div class="form-group">
                                        <label>Tên Lớp / Học Phần <span style="color:red">*</span></label>
                                        <input type="text" id="class-name" class="form-control" placeholder="Ví dụ: Lập trình Java Web" required />
                                    </div>
                                    <div class="form-group">
                                        <label>Chuyên ngành / Khối (Domain)</label>
                                        <input type="text" id="class-domain" class="form-control" placeholder="Ví dụ: CNTT, An toàn thông tin" value="CNTT" />
                                    </div>
                                    <div class="form-group">
                                        <label>Loại phần mềm (Software Type)</label>
                                        <input type="text" id="class-type" class="form-control" placeholder="Ví dụ: Web Application" value="Web Application" />
                                    </div>
                                    <button type="submit" class="btn-submit">🚀 Gửi Request Tạo Lớp (POST /api/class-info/create)</button>
                                </form>
                            </div>

                            <!-- BẢNG DANH SÁCH LỚP HỌC -->
                            <div class="card">
                                <div class="card-header">
                                    <h2 class="card-title">📋 Danh Sách Lớp Học (<span id="class-count">0</span>)</h2>
                                    <button onclick="loadClassInfo()" style="padding: 5px 10px; font-size: 13px; border-radius: 6px; cursor: pointer; border: 1px solid #cbd5e1; background: #fff;">🔄 Tải lại</button>
                                </div>
                                <div style="font-size: 12.5px; color: #64748b; margin-bottom: 12px;">
                                    📌 <em>Quy tắc phân quyền nút Xóa:</em> Chỉ duy nhất <strong>ADMIN</strong> mới xóa được. <strong>Giảng viên</strong> và <strong>Sinh viên</strong> xóa sẽ lập tức văng <strong>Lỗi 403 Forbidden</strong>!
                                </div>
                                <table class="data-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Tên Lớp Học</th>
                                            <th>Khối Ngành</th>
                                            <th>Loại</th>
                                            <th style="text-align: center; width: 100px;">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody id="class-tbody">
                                        <!-- Render bằng JS -->
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- ================= TAB 2: QUẢN LÝ SINH VIÊN (GỐC) ================= -->
                    <div id="student-tab" class="tab-content">
                        <div class="card" style="margin-bottom: 16px;">
                            <div style="font-weight: 600; color: #1e3a8a; margin-bottom: 8px;">🔍 Lọc & Tìm kiếm Sinh viên</div>
                            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                                <input type="text" id="filter-dept" class="form-control" style="width: 220px;" placeholder="Lọc theo khoa..." value="Cong nghe thong tin" />
                                <button onclick="filterByDept()" class="btn-role active admin" style="background: var(--primary);">Lọc Khoa</button>
                                <input type="text" id="filter-keyword" class="form-control" style="width: 220px;" placeholder="Tìm theo từ khóa..." />
                                <button onclick="searchKeyword()" class="btn-role active student">Tìm</button>
                                <button onclick="loadStudents()" class="btn-role">Xem tất cả</button>
                            </div>
                        </div>

                        <div class="main-grid">
                            <div class="card">
                                <div class="card-header"><h2 class="card-title">➕ Thêm Sinh Viên</h2></div>
                                <form id="student-form" onsubmit="handleStudentSubmit(event)">
                                    <input type="hidden" id="student-id" />
                                    <div class="form-group">
                                        <label>Họ tên *</label>
                                        <input type="text" id="student-name" class="form-control" required />
                                    </div>
                                    <div class="form-group">
                                        <label>Ngày sinh *</label>
                                        <input type="date" id="student-dob" class="form-control" required />
                                    </div>
                                    <div class="form-group">
                                        <label>Khoa / Ngành</label>
                                        <input type="text" id="student-dept" class="form-control" />
                                    </div>
                                    <div class="form-group">
                                        <label>Email</label>
                                        <input type="email" id="student-email" class="form-control" />
                                    </div>
                                    <button type="submit" id="btn-save-sv" class="btn-submit">Lưu Sinh Viên</button>
                                </form>
                            </div>
                            <div class="card">
                                <div class="card-header"><h2 class="card-title">📋 Danh Sách Sinh Viên (<span id="student-count">0</span>)</h2></div>
                                <table class="data-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Họ tên</th>
                                            <th>Ngày sinh</th>
                                            <th>Khoa</th>
                                            <th>Email</th>
                                            <th style="text-align: center;">Xóa</th>
                                        </tr>
                                    </thead>
                                    <tbody id="student-tbody"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <script>
                    // Cấu hình tài khoản & Role
                    let currentRole = 'admin';
                    const ROLES = {
                        admin: {
                            name: 'ADMIN (Quản trị viên)',
                            badgeClass: 'admin',
                            badgeColor: '#fee2e2; color: #b91c1c;',
                            auth: 'Basic ' + btoa('admin:admin123'),
                            desc: 'Được phép Tạo, Sửa, và Xóa tất cả dữ liệu (ROLE_ADMIN).'
                        },
                        lecturer: {
                            name: 'GIẢNG VIÊN (Lecturer)',
                            badgeClass: 'lecturer',
                            badgeColor: '#fef3c7; color: #b45309;',
                            auth: 'Basic ' + btoa('lecturer:lecturer123'),
                            desc: 'Được phép Tạo và Sửa lớp học; BỊ CẤM XÓA lớp học (ROLE_LECTURER).'
                        },
                        student: {
                            name: 'SINH VIÊN (Student)',
                            badgeClass: 'student',
                            badgeColor: '#dcfce7; color: #15803d;',
                            auth: 'Basic ' + btoa('student:student123'),
                            desc: 'Chỉ được XEM danh sách; BỊ CẤM Tạo, Sửa và Xóa lớp học (ROLE_STUDENT).'
                        },
                        guest: {
                            name: 'KHÁCH (Chưa đăng nhập)',
                            badgeClass: 'guest',
                            badgeColor: '#f1f5f9; color: #475569;',
                            auth: '',
                            desc: 'Không có quyền truy cập các chức năng bảo mật.'
                        }
                    };

                    function switchRole(roleKey) {
                        currentRole = roleKey;
                        const role = ROLES[roleKey];

                        // Cập nhật giao diện nút bấm
                        document.querySelectorAll('.btn-role').forEach(btn => btn.classList.remove('active', 'admin', 'lecturer', 'student', 'guest'));
                        event.target.classList.add('active', role.badgeClass);

                        // Cập nhật Badge & Mô tả
                        const badge = document.getElementById('current-role-badge');
                        badge.textContent = role.name;
                        badge.style = `background: ${role.badgeColor}`;

                        document.getElementById('role-description').innerHTML = `
                            <span><strong>Quyền hạn hiện tại:</strong> ${role.desc}</span>
                            <span style="color: #64748b;">Header: <code>${role.auth || 'Không có'}</code></span>
                        `;

                        showAlert(`Đã chuyển sang vai trò: ${role.name}`, 'success');
                    }

                    function getHeaders() {
                        const headers = { 'Content-Type': 'application/json' };
                        const auth = ROLES[currentRole].auth;
                        if (auth) {
                            headers['Authorization'] = auth;
                        }
                        return headers;
                    }

                    function showAlert(msg, type) {
                        const box = document.getElementById('alert-box');
                        const icon = document.getElementById('alert-icon');
                        const text = document.getElementById('alert-message');

                        box.className = 'alert-box ' + type;
                        icon.textContent = type === 'danger' ? '🚫' : '✅';
                        text.innerHTML = msg;
                        box.style.display = 'flex';

                        window.scrollTo({ top: 80, behavior: 'smooth' });
                    }

                    function switchTab(tabId, btn) {
                        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                        btn.classList.add('active');
                        document.getElementById(tabId).classList.add('active');
                    }

                    // ================= CLASS INFO API =================
                    async function loadClassInfo() {
                        try {
                            const res = await fetch('/api/class-info/list', { headers: getHeaders() });
                            if (res.status === 403) {
                                showAlert('🚫 Lỗi 403 Forbidden: Vai trò này không được phép xem danh sách!', 'danger');
                                return;
                            }
                            const list = await res.json();
                            renderClassTable(list);
                        } catch (err) {
                            console.error(err);
                        }
                    }

                    function renderClassTable(list) {
                        const tbody = document.getElementById('class-tbody');
                        document.getElementById('class-count').textContent = list.length;
                        tbody.innerHTML = '';

                        if (!list || list.length === 0) {
                            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #64748b; padding: 20px;">Chưa có lớp học nào. Hãy thử tạo mới!</td></tr>';
                            return;
                        }

                        list.forEach(c => {
                            const tr = document.createElement('tr');
                            tr.innerHTML = `
                                <td><code style="font-size: 11px;">${c.id ? c.id.substring(0, 8) + '...' : ''}</code></td>
                                <td><strong>${c.name || ''}</strong></td>
                                <td><span class="badge">${c.domain || 'Chung'}</span></td>
                                <td>${c.softwareType || 'Web'}</td>
                                <td style="text-align: center;">
                                    <button class="btn-action" title="Xóa lớp học" onclick="deleteClass('${c.id}')">🗑️ Xóa</button>
                                </td>
                            `;
                            tbody.appendChild(tr);
                        });
                    }

                    async function handleCreateClass(e) {
                        e.preventDefault();
                        const wrapper = {
                            name: document.getElementById('class-name').value.trim(),
                            domain: document.getElementById('class-domain').value.trim(),
                            softwareType: document.getElementById('class-type').value.trim()
                        };

                        try {
                            const res = await fetch('/api/class-info/create', {
                                method: 'POST',
                                headers: getHeaders(),
                                body: JSON.stringify(wrapper)
                            });

                            if (res.status === 403) {
                                showAlert(`<strong>🚫 LỖI 403 FORBIDDEN (BỊ CHẶN QUYỀN):</strong><br/>
                                    Tài khoản <strong>${ROLES[currentRole].name}</strong> KHÔNG có quyền tạo lớp học!<br/>
                                    <em>Spring Security @PreAuthorize("hasRole('ADMIN') or hasRole('LECTURER')") đã chặn request thành công.</em>`, 'danger');
                                return;
                            }

                            if (res.ok) {
                                document.getElementById('class-name').value = '';
                                showAlert(`<strong>✅ THÀNH CÔNG (200 OK):</strong> Tài khoản <strong>${ROLES[currentRole].name}</strong> đã tạo lớp học thành công!`, 'success');
                                loadClassInfo();
                            } else {
                                const err = await res.json();
                                showAlert('Lỗi: ' + (err.message || res.statusText), 'danger');
                            }
                        } catch (err) {
                            showAlert('Lỗi kết nối: ' + err.message, 'danger');
                        }
                    }

                    async function deleteClass(id) {
                        if (!confirm('Bạn có chắc chắn muốn xóa lớp học này không?')) return;

                        try {
                            const res = await fetch(`/api/class-info/${id}`, {
                                method: 'DELETE',
                                headers: getHeaders()
                            });

                            if (res.status === 403) {
                                showAlert(`<strong>🚫 LỖI 403 FORBIDDEN (BỊ CHẶN QUYỀN):</strong><br/>
                                    Tài khoản <strong>${ROLES[currentRole].name}</strong> KHÔNG có quyền xóa lớp học!<br/>
                                    <em>Chỉ duy nhất ADMIN mới có quyền xóa (@PreAuthorize("hasRole('ADMIN')")).</em>`, 'danger');
                                return;
                            }

                            if (res.ok) {
                                showAlert(`<strong>✅ THÀNH CÔNG (200 OK):</strong> Tài khoản <strong>${ROLES[currentRole].name}</strong> đã xóa lớp học thành công!`, 'success');
                                loadClassInfo();
                            } else {
                                showAlert('Lỗi xóa: ' + res.statusText, 'danger');
                            }
                        } catch (err) {
                            showAlert('Lỗi kết nối: ' + err.message, 'danger');
                        }
                    }

                    // ================= STUDENT API (BÀI 1 & 2) =================
                    async function loadStudents() {
                        try {
                            const res = await fetch('/api/students');
                            const data = await res.json();
                            renderStudentTable(data);
                        } catch (e) { console.error(e); }
                    }

                    function renderStudentTable(students) {
                        const tbody = document.getElementById('student-tbody');
                        document.getElementById('student-count').textContent = students.length;
                        tbody.innerHTML = '';
                        students.forEach(s => {
                            const tr = document.createElement('tr');
                            tr.innerHTML = `
                                <td>#${s.studentId}</td>
                                <td><strong>${s.studentName || ''}</strong></td>
                                <td>${s.dob || '—'}</td>
                                <td><span class="badge">${s.department ? s.department.departmentName : '—'}</span></td>
                                <td>${s.email || '—'}</td>
                                <td style="text-align: center;">
                                    <button class="btn-action" onclick="deleteStudent(${s.studentId})">🗑️</button>
                                </td>
                            `;
                            tbody.appendChild(tr);
                        });
                    }

                    async function filterByDept() {
                        const dept = document.getElementById('filter-dept').value.trim();
                        const res = await fetch(`/api/students/department?department=${encodeURIComponent(dept)}`);
                        renderStudentTable(await res.json());
                    }

                    async function searchKeyword() {
                        const kw = document.getElementById('filter-keyword').value.trim();
                        const res = await fetch(`/api/students/search?keyword=${encodeURIComponent(kw)}`);
                        renderStudentTable(await res.json());
                    }

                    async function handleStudentSubmit(e) {
                        e.preventDefault();
                        const data = {
                            studentName: document.getElementById('student-name').value.trim(),
                            dob: document.getElementById('student-dob').value,
                            email: document.getElementById('student-email').value.trim(),
                            department: { departmentName: document.getElementById('student-dept').value.trim() }
                        };
                        await fetch('/api/students', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data)
                        });
                        loadStudents();
                    }

                    async function deleteStudent(id) {
                        if (!confirm('Xóa sinh viên này?')) return;
                        await fetch(`/api/students/${id}`, { method: 'DELETE' });
                        loadStudents();
                    }

                    // Khởi tạo
                    window.onload = function() {
                        loadClassInfo();
                        loadStudents();
                    };
                </script>
            </body>
            </html>
            """;
    }
}