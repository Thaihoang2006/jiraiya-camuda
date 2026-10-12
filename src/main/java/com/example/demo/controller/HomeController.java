package com.example.demo.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping(value = "/", produces = "text/html;charset=UTF-8")
    public String home() {
        return """
            <!DOCTYPE html>
            <html lang="vi">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Hệ Thống Quản Lý Sinh Viên</title>
                <style>
                    :root {
                        --primary: #2563eb;
                        --primary-hover: #1d4ed8;
                        --green: #15803d;
                        --green-hover: #166534;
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
                        padding: 30px 20px 60px;
                    }
                    .container {
                        max-width: 1140px;
                        margin: 0 auto;
                    }

                    /* Header */
                    .header {
                        text-align: center;
                        margin-bottom: 25px;
                    }
                    .header h1 {
                        font-size: 32px;
                        color: #2563eb;
                        margin: 0 0 6px 0;
                        font-weight: 700;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                    }
                    .header p {
                        margin: 0;
                        font-size: 14px;
                        color: var(--muted);
                        font-weight: 500;
                    }

                    /* Box Query (Bài 2) */
                    .query-box {
                        background-color: #f0f7ff;
                        border: 1px solid #bfdbfe;
                        border-radius: 12px;
                        padding: 18px 24px;
                        margin-bottom: 24px;
                    }
                    .query-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 6px;
                    }
                    .query-title {
                        font-size: 17px;
                        font-weight: 700;
                        color: #1d4ed8;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }
                    .btn-refresh {
                        background: #ffffff;
                        border: 1px solid #cbd5e1;
                        color: #334155;
                        padding: 5px 12px;
                        border-radius: 6px;
                        font-size: 13px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: 6px;
                    }
                    .btn-refresh:hover { background: #f1f5f9; }
                    .query-desc {
                        font-size: 13.5px;
                        color: #475569;
                        margin-bottom: 16px;
                    }

                    /* Filter Row */
                    .filter-bar {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 12px;
                        align-items: center;
                    }
                    .input-group {
                        display: flex;
                        align-items: stretch;
                    }
                    .input-group-addon {
                        background: #ffffff;
                        border: 1px solid #cbd5e1;
                        border-right: none;
                        padding: 8px 12px;
                        font-size: 13px;
                        color: #334155;
                        border-radius: 6px 0 0 6px;
                        white-space: nowrap;
                        display: flex;
                        align-items: center;
                        font-weight: 500;
                    }
                    .input-group input {
                        border: 1px solid #cbd5e1;
                        padding: 8px 12px;
                        font-size: 14px;
                        outline: none;
                        min-width: 180px;
                    }
                    .input-group input:focus {
                        border-color: var(--primary);
                    }
                    .btn-filter-blue {
                        background: var(--primary);
                        color: #fff;
                        border: none;
                        padding: 8px 18px;
                        font-size: 14px;
                        font-weight: 600;
                        border-radius: 0 6px 6px 0;
                        cursor: pointer;
                    }
                    .btn-filter-blue:hover { background: var(--primary-hover); }
                    .btn-filter-green {
                        background: var(--green);
                        color: #fff;
                        border: none;
                        padding: 8px 18px;
                        font-size: 14px;
                        font-weight: 600;
                        border-radius: 0 6px 6px 0;
                        cursor: pointer;
                    }
                    .btn-filter-green:hover { background: var(--green-hover); }
                    .btn-all {
                        background: #ffffff;
                        color: #334155;
                        border: 1px solid #cbd5e1;
                        padding: 8px 16px;
                        font-size: 14px;
                        font-weight: 600;
                        border-radius: 6px;
                        cursor: pointer;
                    }
                    .btn-all:hover { background: #f1f5f9; }

                    /* Main Grid 2 Columns */
                    .main-grid {
                        display: grid;
                        grid-template-columns: 380px 1fr;
                        gap: 24px;
                        align-items: start;
                    }
                    @media (max-width: 900px) {
                        .main-grid {
                            grid-template-columns: 1fr;
                        }
                    }

                    /* Cards */
                    .card {
                        background: var(--card);
                        border: 1px solid var(--border);
                        border-radius: 12px;
                        padding: 24px;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.04);
                    }
                    .card-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 20px;
                    }
                    .card-title {
                        font-size: 18px;
                        font-weight: 700;
                        margin: 0;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        color: #0f172a;
                    }

                    /* Form */
                    .form-group {
                        margin-bottom: 16px;
                    }
                    .form-group label {
                        display: block;
                        font-size: 13.5px;
                        font-weight: 600;
                        color: #1e293b;
                        margin-bottom: 6px;
                    }
                    .form-group label span.required {
                        color: #ef4444;
                    }
                    .form-control {
                        width: 100%;
                        padding: 9px 12px;
                        font-size: 14px;
                        border: 1px solid #cbd5e1;
                        border-radius: 8px;
                        outline: none;
                    }
                    .form-control:focus {
                        border-color: var(--primary);
                    }
                    .btn-submit {
                        width: 100%;
                        background: var(--primary);
                        color: #ffffff;
                        border: none;
                        padding: 12px;
                        font-size: 15px;
                        font-weight: 600;
                        border-radius: 8px;
                        cursor: pointer;
                        transition: background 0.2s;
                        margin-top: 6px;
                    }
                    .btn-submit:hover { background: var(--primary-hover); }
                    .btn-cancel {
                        width: 100%;
                        background: #f1f5f9;
                        color: #475569;
                        border: none;
                        padding: 10px;
                        font-size: 14px;
                        font-weight: 600;
                        border-radius: 8px;
                        cursor: pointer;
                        margin-top: 8px;
                    }
                    .btn-cancel:hover { background: #e2e8f0; }

                    /* Table */
                    .student-table {
                        width: 100%;
                        border-collapse: collapse;
                        font-size: 14px;
                    }
                    .student-table th {
                        background-color: #f8fafc;
                        color: #475569;
                        font-weight: 600;
                        text-align: left;
                        padding: 12px 14px;
                        border-bottom: 2px solid var(--border);
                        font-size: 13px;
                    }
                    .student-table td {
                        padding: 12px 14px;
                        border-bottom: 1px solid var(--border);
                        color: #1e293b;
                    }
                    .student-table tr:hover td {
                        background-color: #f8fafc;
                    }
                    .badge-dept {
                        display: inline-block;
                        background: #eff6ff;
                        color: #1d4ed8;
                        padding: 3px 8px;
                        border-radius: 6px;
                        font-size: 12px;
                        font-weight: 500;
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
                    .sort-wrapper {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        font-size: 13px;
                        color: #64748b;
                    }
                    .sort-select {
                        padding: 5px 10px;
                        border: 1px solid #cbd5e1;
                        border-radius: 6px;
                        font-size: 13px;
                        background: #fff;
                        outline: none;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎓 Hệ Thống Quản Lý Sinh Viên</h1>
                        <p>Bài tập lớn môn Web / Kỹ thuật phần mềm - Spring Boot + MySQL + Hibernate</p>
                    </div>

                    <div class="query-box">
                        <div class="query-header">
                            <div class="query-title">
                                🔍 [Bài 2] Khu Vực Thử Nghiệm Câu Query Tự Viết (@Query trong StudentRepository)
                            </div>
                            <button class="btn-refresh" onclick="resetFilters()">
                                🔄 Xem lại tất cả
                            </button>
                        </div>
                        <div class="query-desc">
                            Thay vì chỉ lấy hết danh sách như Bài 1, Bài 2 cho phép bạn viết câu lệnh truy vấn lọc dữ liệu theo ý muốn.
                        </div>

                        <div class="filter-bar">
                            <!-- Query 1 (Theo Khoa) -->
                            <div class="input-group">
                                <span class="input-group-addon">Query 1 (Theo Khoa)</span>
                                <input type="text" id="filter-dept" value="Cong nghe thong tin" />
                                <button class="btn-filter-blue" onclick="filterByDept()">Lọc</button>
                            </div>

                            <!-- Query 2 (Từ khóa) -->
                            <div class="input-group">
                                <span class="input-group-addon">Query 2 (Từ khóa)</span>
                                <input type="text" id="filter-keyword" placeholder="Ví dụ: An, Cuong, Trọng..." />
                                <button class="btn-filter-green" onclick="searchKeyword()">Tìm</button>
                            </div>

                            <!-- Nút Tất cả SV -->
                            <button class="btn-all" onclick="resetFilters()">Tất cả SV</button>
                        </div>
                    </div>

                    <!-- BỐ CỤC CHÍNH 2 CỘT -->
                    <div class="main-grid">
                        <!-- CỘT TRÁI: FORM THÊM / CẬP NHẬT SINH VIÊN -->
                        <div class="card">
                            <div class="card-header">
                                <h2 class="card-title" id="form-title">
                                    <span style="color: #6366f1; font-size: 20px;">➕</span> Thêm Sinh Viên Mới
                                </h2>
                            </div>
                            <form id="student-form" onsubmit="handleFormSubmit(event)">
                                <input type="hidden" id="student-id" value="" />

                                <div class="form-group">
                                    <label>Họ và Tên (Student Name) <span class="required">*</span></label>
                                    <input type="text" id="student-name" class="form-control" placeholder="Ví dụ: Nguyen Van A" required />
                                </div>

                                <div class="form-group">
                                    <label>Ngày sinh (Date of Birth) <span class="required">*</span></label>
                                    <input type="date" id="student-dob" class="form-control" required />
                                </div>

                                <div class="form-group">
                                    <label>Khoa / Ngành (Department)</label>
                                    <input type="text" id="student-dept" class="form-control" placeholder="Ví dụ: Cong nghe thong tin" />
                                </div>

                                <div class="form-group">
                                    <label>Email</label>
                                    <input type="email" id="student-email" class="form-control" placeholder="Ví dụ: vana@gmail.com" />
                                </div>

                                <button type="submit" id="btn-save" class="btn-submit">Lưu vào MySQL</button>
                                <button type="button" id="btn-cancel" class="btn-cancel" onclick="cancelEdit()" style="display: none;">Hủy bỏ</button>
                            </form>
                        </div>

                        <!-- CỘT PHẢI: BẢNG DANH SÁCH SINH VIÊN -->
                        <div class="card">
                            <div class="card-header">
                                <h2 class="card-title">
                                    📋 Danh Sách Tất Cả Sinh Viên (<span id="student-count">0</span>)
                                </h2>
                                <div class="sort-wrapper">
                                    <span>Sắp xếp:</span>
                                    <select id="sort-select" class="sort-select" onchange="loadStudents()">
                                        <option value="id_asc">Mã ID (Tăng dần)</option>
                                        <option value="id_desc">Mã ID (Giảm dần)</option>
                                        <option value="name_asc">Họ tên (A - Z)</option>
                                        <option value="name_desc">Họ tên (Z - A)</option>
                                    </select>
                                </div>
                            </div>

                            <table class="student-table">
                                <thead>
                                    <tr>
                                        <th style="width: 50px;">ID</th>
                                        <th>Họ và Tên</th>
                                        <th style="width: 110px;">Ngày Sinh</th>
                                        <th>Khoa / Ngành</th>
                                        <th>Email</th>
                                        <th style="width: 100px; text-align: center;">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody id="student-tbody">
                                    <!-- Dữ liệu render bằng JavaScript -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <script>
                    let currentStudents = [];

                    // 1. Tải danh sách sinh viên từ API
                    async function loadStudents() {
                        const sort = document.getElementById('sort-select').value;
                        let sortBy = 'studentId';
                        let direction = 'asc';
                        if (sort === 'id_desc') {
                            sortBy = 'studentId';
                            direction = 'desc';
                        } else if (sort === 'name_asc') {
                            sortBy = 'studentName';
                            direction = 'asc';
                        } else if (sort === 'name_desc') {
                            sortBy = 'studentName';
                            direction = 'desc';
                        }

                        try {
                            const res = await fetch(`/api/students?sort=${sort}&sortBy=${sortBy}&direction=${direction}`);
                            const data = await res.json();
                            const students = Array.isArray(data) ? data : (data.content || []);
                            currentStudents = students;
                            renderTable(students);
                        } catch (err) {
                            console.error('Lỗi khi tải sinh viên:', err);
                        }
                    }

                    // 2. Render bảng sinh viên
                    function renderTable(students) {
                        const tbody = document.getElementById('student-tbody');
                        const countEl = document.getElementById('student-count');
                        tbody.innerHTML = '';
                        countEl.textContent = students.length;

                        if (students.length === 0) {
                            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--muted); padding: 30px;">Không có sinh viên nào.</td></tr>';
                            return;
                        }

                        students.forEach(s => {
                            const tr = document.createElement('tr');
                            const deptName = s.department ? s.department.departmentName : 'Chưa có khoa';
                            tr.innerHTML = `
                                <td><strong>#${s.studentId}</strong></td>
                                <td style="font-weight: 600; color: #1e293b;">${escapeHtml(s.studentName || '')}</td>
                                <td>${s.dob || '—'}</td>
                                <td><span class="badge-dept">${escapeHtml(deptName)}</span></td>
                                <td>${s.email ? `<a href="mailto:${s.email}" style="color: var(--primary); text-decoration: none;">${escapeHtml(s.email)}</a>` : '—'}</td>
                                <td style="text-align: center;">
                                    <button class="btn-action" title="Sửa sinh viên" onclick="startEdit(${s.studentId})">✏️</button>
                                    <button class="btn-action" title="Xóa sinh viên" onclick="deleteStudent(${s.studentId})">🗑️</button>
                                </td>
                            `;
                            tbody.appendChild(tr);
                        });
                    }

                    // 3. Query 1: Lọc theo khoa
                    async function filterByDept() {
                        const dept = document.getElementById('filter-dept').value.trim();
                        if (!dept) return loadStudents();
                        try {
                            const res = await fetch(`/api/students/department?department=${encodeURIComponent(dept)}`);
                            const data = await res.json();
                            renderTable(data);
                        } catch (err) {
                            alert('Lỗi lọc theo khoa: ' + err.message);
                        }
                    }

                    // 4. Query 2: Tìm kiếm theo từ khóa
                    async function searchKeyword() {
                        const keyword = document.getElementById('filter-keyword').value.trim();
                        if (!keyword) return loadStudents();
                        try {
                            const res = await fetch(`/api/students/search?keyword=${encodeURIComponent(keyword)}`);
                            const data = await res.json();
                            renderTable(data);
                        } catch (err) {
                            alert('Lỗi tìm kiếm: ' + err.message);
                        }
                    }

                    // 5. Nút xem lại tất cả
                    function resetFilters() {
                        document.getElementById('filter-keyword').value = '';
                        loadStudents();
                    }

                    // 6. Xử lý Thêm mới / Cập nhật
                    async function handleFormSubmit(e) {
                        e.preventDefault();

                        const id = document.getElementById('student-id').value;
                        const dobVal = document.getElementById('student-dob').value;
                        const departmentName = document.getElementById('student-dept').value.trim();

                        const studentData = {
                            studentName: document.getElementById('student-name').value.trim(),
                            dob: dobVal ? dobVal : null,
                            email: document.getElementById('student-email').value.trim(),
                            department: departmentName
                                ? { departmentName: departmentName }
                                : null
                        };

                        try {
                            let res;
                            if (id) {
                                res = await fetch(`/api/students/${id}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(studentData)
                                });
                            } else {
                                res = await fetch('/api/students', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(studentData)
                                });
                            }

                            if (res.ok) {
                                cancelEdit();
                                await loadStudents();
                            } else {
                                const errText = await res.text();
                                alert('Lỗi từ máy chủ: ' + (errText || 'Không thể lưu sinh viên'));
                            }
                        } catch (err) {
                            alert('⚠️ Không thể kết nối tới Server (Lỗi: ' + err.message + ')! Hãy chắc chắn rằng ứng dụng Spring Boot vẫn đang chạy.');
                        }
                    }

                    // 7. Chế độ sửa sinh viên
                    function startEdit(id) {
                        const student = currentStudents.find(s => s.studentId === id);
                        if (!student) return;

                        document.getElementById('student-id').value = student.studentId;
                        document.getElementById('student-name').value = student.studentName || '';
                        document.getElementById('student-dob').value = student.dob || '';
                        document.getElementById('student-dept').value = student.department ? student.department.departmentName : '';
                        document.getElementById('student-email').value = student.email || '';

                        document.getElementById('form-title').innerHTML =
                            `<span style="color: #f59e0b; font-size: 20px;">✏️</span> Sửa Sinh Viên #${student.studentId}`;

                        document.getElementById('btn-save').textContent = 'Cập nhật vào MySQL';
                        document.getElementById('btn-cancel').style.display = 'block';

                        window.scrollTo({ top: 150, behavior: 'smooth' });
                    }

                    // 8. Hủy chế độ sửa
                    function cancelEdit() {
                        document.getElementById('student-id').value = '';
                        document.getElementById('student-form').reset();
                        document.getElementById('form-title').innerHTML = `<span style="color: #6366f1; font-size: 20px;">➕</span> Thêm Sinh Viên Mới`;
                        document.getElementById('btn-save').textContent = 'Lưu vào MySQL';
                        document.getElementById('btn-cancel').style.display = 'none';
                    }

                    // 9. Xóa sinh viên
                    async function deleteStudent(id) {
                        if (!confirm(`Bạn có chắc chắn muốn xóa sinh viên ID #${id} không?`)) {
                            return;
                        }
                        try {
                            const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
                            if (res.ok) {
                                loadStudents();
                            } else {
                                alert('Không thể xóa sinh viên này.');
                            }
                        } catch (err) {
                            alert('Lỗi: ' + err.message);
                        }
                    }

                    function escapeHtml(str) {
                        return String(str).replace(/&/g, '&amp;')
                                          .replace(/</g, '&lt;')
                                          .replace(/>/g, '&gt;')
                                          .replace(/"/g, '&quot;')
                                          .replace(/'/g, '&#039;');
                    }

                    // Tải dữ liệu khi mở trang
                    window.onload = loadStudents;
                </script>
            </body>
            </html>
            """;
    }
}