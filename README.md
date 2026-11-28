# 🎓 ĐỒ ÁN MÔN HỌC: KỸ THUẬT PHẦN MỀM / KIẾN TRÚC PHẦN MỀM
## Đề tài: **Jiraiya (TeamFlow Core) – Nền tảng Quản trị Dự án Agile/Scrum & Điều phối Quy trình Nghiệm thu Camunda BPMN 2.0**

<p align="center">
  <img src="https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen.svg" alt="Spring Boot 3" />
  <img src="https://img.shields.io/badge/Java-17-blue.svg" alt="Java 17" />
  <img src="https://img.shields.io/badge/Camunda%20BPMN-7.20-orange.svg" alt="Camunda BPMN" />
  <img src="https://img.shields.io/badge/Security-JWT%20%26%20OAuth2-red.svg" alt="Security" />
  <img src="https://img.shields.io/badge/Frontend-Vanilla%20JS%20%26%20CSS3-yellow.svg" alt="Frontend" />
  <img src="https://img.shields.io/badge/Status-Completed%20%26%20Ready-success.svg" alt="Status" />
</p>

---

## 📌 1. THÔNG TIN ĐỒ ÁN
* **Học phần / Môn học:** Kỹ thuật Phần mềm / Kiến trúc Phần mềm / Phát triển Hệ thống Phân tán
* **Giảng viên hướng dẫn:** Bộ môn Công nghệ Phần mềm
* **Sinh viên thực hiện:** Thái Hoàng Nguyễn
* **Phiên bản:** v2.6 (Bản nộp báo cáo môn học & sẵn sàng mở rộng)
* **Trạng thái:** Đã kiểm thử toàn diện, đạt 100% tiêu chí kiến trúc backend và giao diện người dùng.

---

## 🎯 2. GIỚI THIỆU & MỤC TIÊU ĐỀ TÀI

**Jiraiya (TeamFlow Core)** là hệ thống quản lý công việc và đồ án nhóm chuyên nghiệp dành cho sinh viên và giảng viên, kết hợp giữa mô hình quản trị linh hoạt **Agile/Scrum** (lấy cảm hứng từ Jira Software & Linear) với **Động cơ điều phối quy trình nghiệp vụ quốc tế Camunda BPMN 2.0**.

### Các tính năng cốt lõi đã hoàn thiện:
1. **Quản lý Yêu cầu & Backlog (`/#/backlog`):** Phân rã Issue thành Story, Task, Bug; chấm điểm Story Points (Fibonacci), gán Epic và phân loại bằng icon trạng thái Linear (`○` Cần làm, `◐` Đang làm, `⚙` Chờ duyệt, `✓` Hoàn thành).
2. **Bảng Sprint tương tác trực quan (`/#/sprint-board`):** Bảng Scrum 5 cột chuẩn mực (**TO DO**, **IN PROGRESS**, **IN REVIEW**, **TESTING**, **DONE**), kéo thả thẻ mượt mà, chuyển đổi linh hoạt giữa chế độ xem **Toàn nhóm (Team View)** và **Công việc của tôi (My Tasks)**.
3. **Điều phối tự động bằng Camunda BPMN 2.0 (`/#/workflow`):** Tự động hóa quy trình Thành viên nộp bài nghiệm thu -> Nhóm trưởng review -> Rẽ nhánh Exclusive Gateway (`Approve` tự động đổi task sang `DONE`, `Reject` chuyển sang trạng thái `Rework` để sửa lại).
4. **Phân quyền ngữ cảnh theo từng Dự án (Contextual RBAC):** Một sinh viên có thể là **Chủ dự án / Nhóm trưởng** ở môn học này nhưng đóng vai trò **Thành viên** ở môn học khác.
5. **Quản trị Kho mã nguồn (Git Repositories):** Quản lý liên kết repository, theo dõi branch, commit và chuẩn bị sẵn cổng tích hợp GitHub API.
6. **Báo cáo tiến độ & Biểu đồ Burndown (`/#/reports`):** Thống kê Story Points hoàn thành, đo lường tốc độ chạy Sprint (Velocity).

---

## 🏗️ 3. KIẾN TRÚC HỆ THỐNG BACKEND (LAYERED ARCHITECTURE)

Hệ thống được thiết kế theo đúng mô hình phân tầng chuẩn mực theo giáo trình giảng dạy:

```
Client: Jiraiya Web Client (HTML5, Modern CSS, ES6 JavaScript)
  │ (HTTP REST JSON & JWT Bearer Token)
  ▼
[ 1. REST Controller Layer: Interface & RestImpl ]
  │  com.example.demo.rest.*          (Bản hợp đồng API)
  │  com.example.demo.rest.impl.*     (Hiện thực hóa Controller)
  ▼
[ 2. Service Business Layer ]
  │  com.example.demo.service.*       (Xử lý nghiệp vụ & tính toán SP)
  │  com.example.demo.service.impl.*
  ▼
[ 3. Workflow Engine: Camunda BPMN 2.0 ]
  │  RuntimeService, TaskService, HistoryService
  │  Sơ đồ quy trình: processes/task_approval_process.bpmn
  ▼
[ 4. Persistence / DAO Layer ]
  │  com.example.demo.dao.impl.*      (HibernateGenericDao, JPA EntityManager)
  │  com.example.demo.entity.*        (JPA Entities)
  ▼
Hệ quản trị CSDL: MySQL / H2 Database
```

> 💡 **Điểm nhấn thiết kế:**
> * Toàn bộ các API đều tách rời rõ ràng giữa **`Interface`** và **`Impl`** theo đúng nguyên tắc *Loose Coupling* và *Dependency Injection*.
> * Dữ liệu vào/ra được bọc bằng các đối tượng **DTO / Wrapper**, kiểm tra tính hợp lệ qua `@Valid`.
> * Bắt lỗi tập trung bằng **`CommonRestExceptionHandler`**, đảm bảo phản hồi JSON đồng nhất và không bao giờ để lộ lỗi 500 ra bên ngoài.

---

## 🔌 4. DANH MỤC CÁC REST API CHÍNH

| Nhóm API | Base Path | Phương thức chính | Mô tả chức năng |
| :--- | :--- | :--- | :--- |
| **Xác thực & Bảo mật** | `/api/auth` | `POST /login`, `POST /register`, `GET /me` | Cấp phát chuỗi JWT Bearer Token, kiểm tra mật khẩu mã hóa BCrypt. |
| **Quản lý Công việc** | `/api/tasks` | `GET`, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` | CRUD thẻ Issue, chấm điểm Story Points, cập nhật trạng thái kéo thả Kanban. |
| **Quy trình Camunda** | `/api/workflow` | `POST /tasks/submit`, `POST /tasks/{id}/review`, `GET /history` | Khởi chạy Process Instance, duyệt/từ chối bài nghiệm thu, xem Audit Trail. |
| **Chu kỳ Sprint** | `/api/sprints` | `GET`, `POST`, `PUT /{id}`, `DELETE /{id}` | Tạo Sprint, đặt ngày bắt đầu/kết thúc, ghi nhận mục tiêu Sprint (Goal). |
| **Đồ án & Nhóm** | `/api/projects` | `GET`, `POST`, `GET /{id}/members`, `PUT /members/role` | Quản lý dự án, cấu hình phân quyền vai trò cho từng thành viên trong nhóm. |
| **Tài liệu Đồ án** | `/api/documents` | `POST /upload`, `GET /download/{id}`, `POST /delete` | Tải lên tài liệu qua MinIO, kiểm tra tên file <= 50 ký tự theo mẫu bài giảng. |

---

## ⚙️ 5. HƯỚNG DẪN CÀI ĐẶT & CHẠY ỨNG DỤNG

### 1. Yêu cầu môi trường
* **Java Development Kit (JDK):** Phiên bản 17 trở lên.
* **Gradle:** 8.x (hoặc sử dụng wrapper `gradlew` đính kèm sẵn trong mã nguồn).
* **Trình duyệt web:** Google Chrome, Microsoft Edge hoặc Firefox hiện đại.
* **CSDL:** Mặc định dự án tích hợp sẵn H2 in-memory (không cần cài đặt gì thêm, tự động tạo bảng và nạp dữ liệu mẫu). Nếu muốn chạy MySQL, cấu hình thông số tại `src/main/resources/application.properties`.

### 2. Khởi chạy ứng dụng
Mở Terminal hoặc Command Prompt tại thư mục dự án và chạy:

```bash
# Đối với hệ điều hành Windows:
.\gradlew.bat bootRun

# Đối với macOS / Linux:
./gradlew bootRun
```

Sau khi màn hình hiển thị thông báo:
```
=======================================================
🚀 Ứng dụng Jiraiya đã khởi động THÀNH CÔNG!
🔗 Link truy cập: http://localhost:8081
=======================================================
```

Mở trình duyệt và truy cập: **`http://localhost:8081`**

### 3. Tài khoản mẫu kiểm thử nhanh (Demo Accounts)
Trên màn hình Đăng nhập đã có sẵn các nút bấm điền nhanh tài khoản để thầy cô chấm bài:

| Vai trò | Email đăng nhập | Mật khẩu | Quyền hạn trong hệ thống |
| :--- | :--- | :--- | :--- |
| **👑 Chủ dự án / Trưởng nhóm** | `owner@jiraiya.local` | `password123` | Toàn quyền tạo Sprint, duyệt bài Camunda BPMN, đóng Sprint. |
| **💻 Thành viên nhóm** | `member@jiraiya.local` | `password123` | Nhận nhiệm vụ, cập nhật tiến độ công việc, nộp bài nghiệm thu. |
| **🌐 Đăng nhập bằng Google** | Bấm nút *"Tiếp tục với Google"* | - | Tự động đồng bộ tài khoản Google OAuth2 và cấp JWT Token nội bộ. |

---

## 🚀 6. ĐỊNH HƯỚNG MỞ RỘNG TRONG TƯƠNG LAI (FUTURE WORK)

Mặc dù hiện tại dự án được hoàn thiện làm **Đồ án Môn học**, kiến trúc mã nguồn đã được quy hoạch sẵn sàng để mở rộng thành sản phẩm quy mô lớn:

1. **Tích hợp sâu GitHub REST API & Webhooks:**
   * Hiện tại: Quản lý URL repository và tracking commit theo dữ liệu thực thể nội bộ.
   * Giai đoạn tiếp theo: Kết nối trực tiếp với GitHub REST API v3/v4 và Webhooks (sử dụng chữ ký bảo mật HMAC SHA-256) để tự động chuyển trạng thái Issue từ `IN_PROGRESS` sang `IN_REVIEW` khi mở Pull Request, và tự động đóng `DONE` khi PR được merge vào nhánh chính.
2. **Hệ thống Thông báo Thời gian thực (Real-time Notifications):**
   * Tích hợp WebSocket (STOMP) để khi Nhóm trưởng duyệt bài trên Camunda, Thành viên nhận thông báo đẩy tức thì mà không cần tải lại trang.
3. **Module Chấm điểm & Đánh giá Tiêu chí (Grading Rubrics):**
   * Cho phép Giảng viên chấm điểm đồ án trực tiếp trên từng Sprint dựa trên số lượng Story Points và chất lượng commit mã nguồn của từng sinh viên.

---

## 📄 7. BẢN QUYỀN & GIẤY PHÉP
Dự án được xây dựng phục vụ mục đích học tập và nghiên cứu môn học. Bản quyền thuộc về sinh viên thực hiện và thầy Nguyễn Văn Tình-Giảng viên hướng dẫn.
