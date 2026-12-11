# 🎓 ĐỒ ÁN MÔN HỌC: LẬP TRÌNH WEB
## **Jiraiya (TeamFlow Core) – Nền tảng Quản trị Dự án Agile/Scrum & Điều phối Quy trình Nghiệm thu Camunda BPMN 2.0**

<p align="center">
  <img src="https://img.shields.io/badge/Spring%20Boot-4.1.1-brightgreen.svg" alt="Spring Boot 4.1.1" />
  <img src="https://img.shields.io/badge/Java-21-blue.svg" alt="Java 21" />
  <img src="https://img.shields.io/badge/React-Vite-61DAFB.svg" alt="React + Vite" />
  <img src="https://img.shields.io/badge/Camunda%20BPMN-7.22-orange.svg" alt="Camunda BPMN" />
  <img src="https://img.shields.io/badge/Database-MySQL-4479A1.svg" alt="MySQL" />
  <img src="https://img.shields.io/badge/Security-JWT%20%2B%20Shield-red.svg" alt="JWT + Security Shield" />
</p>

> 🌐 **Bản triển khai thực tế (Azure VM):** [https://40-82-155-86.sslip.io](https://40-82-155-86.sslip.io)  
> 📘 **Tài liệu Phân tích Nghiệp vụ (BA):** [BA.md](./BA.md)

---

## 📌 1. THÔNG TIN ĐỒ ÁN
* **Học phần / Môn học:** Lập trình Web
* **Giảng viên hướng dẫn:** Nguyễn Văn Tình
* **Sinh viên thực hiện:** Thái Hoàng Nguyễn
* **Kiến trúc:** Monolith Backend (`Spring Boot` + `Camunda BPMN` + `MySQL` + `MinIO`) phục vụ SPA Frontend (`React` + `Vite`) đóng gói tại `src/main/resources/static`.

---

## 🎯 2. CÁC TÍNH NĂNG CỐT LÕI

1. **Phân quyền 3 cấp theo Dự án (Contextual RBAC — `LEADER` / `DEPUTY` / `MEMBER`):**
   * **Chủ dự án (`LEADER`):** Toàn quyền trên dự án, bổ nhiệm/thu hồi **Phó dự án**, sửa/xóa dự án, quản lý Sprint, công việc, tài nguyên và duyệt bài.
   * **Phó dự án (`DEPUTY`):** Được Chủ dự án cấp quyền (và có thể thu hồi bất kỳ lúc nào); sở hữu quyền điều phối tương đương Chủ dự án (tạo/sửa Sprint, tạo/giao/xóa công việc, duyệt & QA, mời/xóa thành viên thường, quản lý tài nguyên), trừ xóa/sửa dự án gốc và thay đổi quyền Chủ/Phó dự án.
   * **Thành viên (`MEMBER`):** Không được tạo Sprint, tạo/xóa công việc hoặc quản lý tài nguyên; tập trung thực thi công việc được giao (kéo thả tiến độ `TODO → DOING → IN_REVIEW`, tick checklist, bình luận và **chỉnh sửa Link nguồn / Nhánh / Tài nguyên** của task được giao).
2. **Quy trình Mời thành viên Đồng ý / Từ chối (`PENDING` → `ACTIVE`):**
   * Thành viên được mời chỉ nhìn thấy dự án và được giao việc/bổ nhiệm sau khi bấm **Đồng ý** tham gia.
3. **Quản lý Yêu cầu, Backlog & Chu kỳ Sprint (`/#/backlog`, `/#/sprints`, `/#/sprint-board`):**
   * Phân rã Story / Task / Bug / Subtask, chấm Story Points, gán Epic.
   * Bảng Sprint 5 cột chuẩn (**TO DO**, **IN PROGRESS**, **IN REVIEW**, **TESTING**, **DONE**), kéo thả theo đúng quy tắc chuyển bước và phân quyền người làm / người duyệt.
   * Ràng buộc ngày bắt đầu Sprint không nhỏ hơn hiện tại, ngày kết thúc không trước ngày bắt đầu, chặn tạo công việc khi chưa có dự án.
4. **Điều phối Quy trình Nghiệm thu Camunda BPMN 2.0 (`/#/workflow`):**
   * Quản lý luồng duyệt 5 bước và rẽ nhánh `Approve` → `TESTING` → `DONE` / `Reject` → `REWORK`.
5. **Tài nguyên & Liên kết Đa ngành (`/#/repositories`):**
   * Quản lý tài nguyên theo từng dự án (Google Drive, Figma, Notion, Canva, Docs/Sheet, GitHub/GitLab, Website...), kiểm tra URL hoàn chỉnh (`http://` / `https://` hợp lệ) và liên kết tới công việc trong dự án.
6. **Đồng bộ Thời gian thực & Thông báo Thông minh:**
   * Tự động đồng bộ dữ liệu mỗi **4 giây**, phân loại tab thông báo (`Tất cả`, `Chưa đọc`, `Cần xử lý`) và gộp thông báo theo công việc cho Chủ/Phó dự án.
7. **Giao diện Đa Theme & Responsive Mobile:**
   * Nhiều bộ theme tùy biến (bao gồm **Thanh Ngọc · Kiếm Khí** với hệ thống cảnh giới/phi kiếm tương tác và **Giáng sinh · Tuyết & Đèn** với người tuyết lăn tuyết tương tác), tối ưu hiển thị cho cả Desktop, split-screen và Mobile.
8. **Bảo mật Nhiều lớp:**
   * `JwtAuthenticationFilter` (đọc `JWT_SECRET` từ biến môi trường), Google OAuth2, khóa đăng ký công khai về `ROLE_STUDENT`, phòng chống IDOR ở tầng REST/Service và `SecurityShieldFilter`.

---

## 🏗️ 3. KIẾN TRÚC HỆ THỐNG

```text
Client: React 18 + Vite SPA (frontend/src/)
  │ (HTTP REST JSON + JWT Bearer Token + 4s Realtime Sync)
  ▼
Security Chain: SecurityShieldFilter → JwtAuthenticationFilter → @PreAuthorize (@projectSecurity)
  │
  ▼
REST Layer:       com.example.jiraiya.rest.* / rest.impl.*
Business Layer:   com.example.jiraiya.service.* (TeamFlowService, ProjectSecurityService, WorkflowService...)
Workflow Engine:  Camunda BPMN 7.22 (processes/*.bpmn)
Persistence/DAO:  com.example.jiraiya.dao.* / entity.* (JPA / Hibernate)
Database & Files: MySQL + MinIO Object Storage
```

---

## 🔌 4. DANH MỤC API CHÍNH

| Nhóm API | Base Path | Chức năng chính |
| :--- | :--- | :--- |
| **Xác thực** | `/api/auth` | Đăng nhập, đăng ký (`ROLE_STUDENT`), lấy thông tin user (`/me`), Google OAuth2. |
| **Dự án & Thành viên** | `/api/projects` | CRUD dự án, mời thành viên (`PENDING`), Đồng ý/Từ chối lời mời, cấp/thu hồi vai trò `DEPUTY`/`LEADER`/`MEMBER`. |
| **Công việc** | `/api/tasks` | Tạo/xóa task (`LEADER`/`DEPUTY`), cập nhật tiến độ & link nguồn, kiểm tra chuyển bước tuần tự. |
| **Chu kỳ Sprint** | `/api/sprints` | Tạo, sửa, xóa và lọc Sprint theo dự án (`LEADER`/`DEPUTY` quản lý). |
| **Camunda Workflow** | `/api/workflow` | Nộp duyệt, hàng chờ Review/QA/Rework, lịch sử quy trình BPMN. |
| **Tài nguyên & Liên kết** | `/api/repositories` | Quản lý liên kết tài liệu/kho mã nguồn đa ngành theo dự án và kiểm tra URL hợp lệ. |
| **Thông báo & Tài liệu** | `/api/notifications`, `/api/documents` | Đồng bộ thông báo, đánh dấu đã đọc, tải lên/tải xuống tệp qua MinIO. |

---

## ⚙️ 5. HƯỚNG DẪN BUILD, CHẠY & TRIỂN KHAI

### 5.1. Yêu cầu môi trường
* **Java Development Kit (JDK):** 21
* **Node.js:** 20.x (để build `frontend/`)
* **MySQL:** Cấu hình qua `.env` / `application.properties`

### 5.2. Build Frontend & Chạy Backend cục bộ
```bash
# 1. Build React frontend vào src/main/resources/static
cd frontend
npm ci
npm run build
cd ..

# 2. Chạy Spring Boot Backend (Windows / macOS-Linux)
.\gradlew.bat bootRun
# hoặc:
./gradlew bootRun
```

Đóng gói file JAR triển khai:
```bash
.\gradlew.bat bootJar -x test --no-daemon
```

### 5.3. Triển khai tự động (CI/CD — Azure VM)
Mỗi khi push lên nhánh `main`, GitHub Actions (`.github/workflows/deploy.yml`) sẽ:
1. Cài dependencies và build `frontend/` (`npm ci && npm run build`).
2. Đóng gói JAR bằng `./gradlew bootJar -x test --no-daemon`.
3. SSH vào Azure Ubuntu VM để kéo code mới và khởi chạy lại container qua `docker compose --env-file .env.stagging -f docker-compose.stagging.yml up -d --build app`.

---

## 📄 6. BẢN QUYỀN
Dự án được xây dựng phục vụ mục đích học tập và nghiên cứu môn học **Lập trình Web** (Giảng viên hướng dẫn: **Nguyễn Văn Tình** — Sinh viên thực hiện: **Thái Hoàng Nguyễn**).
