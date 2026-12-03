# Tài liệu Phân tích Nghiệp vụ (BA Specification) — Hệ thống Quản lý Dự án Jiraiya

**Phiên bản:** 1.0  
**Nhánh Git:** `ba`  
**Phạm vi:** Hệ thống quản lý dự án Agile/Scrum, phân quyền nhóm (RBAC), tích hợp kho mã nguồn Git và điều phối quy trình nghiệm thu công việc tuần tự 5 giai đoạn bằng Camunda BPMN 2.0.

---

## 1. Tổng quan & Mục tiêu hệ thống

### 1.1. Bối cảnh nghiệp vụ
Trong các dự án phát triển phần mềm và đồ án môn học theo nhóm, việc chỉ dùng bảng Kanban tự do thường dẫn đến tình trạng thành viên tự ý kéo công việc từ chưa làm (`TODO`) sang hoàn thành (`DONE`) mà chưa qua Review mã nguồn của Nhóm trưởng và chưa được QA/Tester kiểm thử. Đồng thời, mã nguồn (GitHub) và tài liệu dự án thường tách rời khỏi thẻ công việc khiến việc đối chiếu khi nghiệm thu mất nhiều thời gian.

### 1.2. Mục tiêu của Jiraiya
- Chuẩn hóa quy trình thực thi công việc theo **5 giai đoạn tuần tự bắt buộc**: **Cần làm (`TODO`) → Đang thực hiện (`DOING`) → Chờ duyệt (`IN_REVIEW`) → Kiểm thử QA (`TESTING`) → Hoàn thành (`DONE`)**.
- Tích hợp **Camunda BPMN 2.0 Engine** (`task-approval-process`) ở tầng Backend để kiểm soát luồng nộp duyệt, phê duyệt/từ chối và yêu cầu chỉnh sửa (`REWORK`).
- Gắn kết trực tiếp thẻ công việc (Issue/Task) với **Kho mã nguồn Git** (nhánh feature, Pull Request, Commit) để Nhóm trưởng kiểm tra nhanh ngay trong ngăn chi tiết hoặc Hộp thư phê duyệt.
- Đảm bảo trải nghiệm người dùng hiện đại: đăng nhập **Google OAuth 2.0**, chuyển đổi ngôn ngữ thuần **Tiếng Việt / English**, hỗ trợ **8 bộ giao diện màu** cùng tùy chọn Bật/Tắt hiệu ứng nền.

---

## 2. Kiến trúc & Công nghệ nền tảng

| Lớp hệ thống | Công nghệ áp dụng | Ghi chú triển khai |
| :--- | :--- | :--- |
| **Frontend (SPA)** | React.js + Vite | Mã nguồn tại `frontend/`, biên dịch ra `src/main/resources/static/` để Spring Boot phục vụ trực tiếp ở `/` |
| **Backend API** | Spring Boot `4.1.1`, Java `21` | RESTful API (`/api/**`), Swagger/OpenAPI Docs (`/v3/api-docs`, `/swagger-ui.html`) |
| **Workflow Engine** | Camunda BPM `7.22.0` | Định nghĩa quy trình `src/main/resources/processes/task_approval_process.bpmn` |
| **Bảo mật & Xác thực** | Spring Security + JWT (`jjwt 0.12.6`) + Google OAuth2 Client | Method-level RBAC qua `@EnableMethodSecurity(prePostEnabled = true)` |
| **Cơ sở dữ liệu** | MySQL (`mysql-connector-j`) | Lưu trữ dữ liệu dự án, công việc, thành viên và lịch sử Camunda |
| **Lưu trữ tệp** | MinIO (`io.minio:minio 8.5.17`) | Upload/download/quản lý phiên bản tài liệu đính kèm (`/api/documents/**`) |
| **Thông báo Email** | Spring Mail (`smtp.gmail.com`) | Hỗ trợ gửi email thông báo hệ thống |

---

## 3. Tác nhân & Phân quyền (Actors & RBAC Matrix)

Hệ thống phân tách quyền theo **2 tầng**: **Vai trò hệ thống** (`ROLE_ADMIN`, `ROLE_LECTURER`, `ROLE_STUDENT`) và **Vai trò trong dự án** (`LEADER`, `MEMBER`, `TESTER`).

| Tác nhân | Vai trò / Mô tả | Quyền hạn nghiệp vụ chính |
| :--- | :--- | :--- |
| **Admin (`ROLE_ADMIN`)** | Quản trị viên toàn hệ thống | Toàn quyền truy cập mọi dự án, bỏ qua giới hạn thành viên nhóm, quản lý người dùng và xóa dữ liệu. |
| **Giảng viên (`ROLE_LECTURER`)** | Người theo dõi / đánh giá đồ án | Xem tiến độ mọi dự án (`isMember`), xem danh sách chờ duyệt (`pending-review`), chờ QA (`pending-testing`), báo cáo và tài liệu. |
| **Nhóm trưởng (`LEADER` trong dự án)** | Điều phối nhóm thực hiện dự án | Quản lý dự án/Sprint, thêm hoặc đổi vai trò thành viên, tạo/sửa/xóa Task, thực hiện **Phê duyệt Đạt (`✓`) hoặc Từ chối (`✕`)** tại bước `IN_REVIEW`. |
| **Thành viên (`MEMBER` / `ROLE_STUDENT`)** | Lập trình viên thực thi nhiệm vụ | Xem dự án mình tham gia, nhận việc (`TODO → DOING`), tạo/cập nhật tiến độ Task được giao (`canEditTask`), nộp duyệt vào Camunda và sửa lại bài khi ở `REWORK`. |
| **QA / Tester (`TESTER` / `LEADER`)** | Kiểm thử chất lượng trước khi đóng Task | Kiểm thử các Task ở trạng thái `TESTING` trên môi trường Staging/Test; xác nhận **Đạt kiểm thử (`qaPassed=true` → `DONE`)** hoặc **Phát hiện lỗi (`qaPassed=false` → `REWORK`)**. |

> **Cơ chế kiểm tra ở Backend (`ProjectSecurityService`):**
> - `@projectSecurity.isLeader(#projectId, authentication)`: `ADMIN` hoặc `leaderUsername` của Project hoặc có `roleInGroup = LEADER`.
> - `@projectSecurity.isMember(#projectId, authentication)`: `ADMIN`, `LECTURER`, hoặc thuộc danh sách thành viên dự án.
> - `@projectSecurity.canEditTask(#taskId, authentication)`: `ADMIN`, `LEADER` của dự án chứa Task, hoặc chính người được giao (`assignedTo`).

---

## 4. Quy trình nghiệp vụ cốt lõi (Workflow 5 giai đoạn & Camunda BPMN)

### 4.1. Định nghĩa quy trình Camunda (`task-approval-process`)
Tệp BPMN `src/main/resources/processes/task_approval_process.bpmn` định nghĩa luồng nghiệm thu khép kín:

```mermaid
flowchart LR
    S(["StartEvent_TaskSubmitted<br/>Thành viên nộp duyệt"]) --> LR["UserTask_LeaderReview<br/>(Nhóm trưởng Review)<br/>candidateGroups: LEADER"]
    LR --> G1{"Gateway_ReviewDecision<br/>approved?"}
    G1 -- "approved == true<br/>(✓ Duyệt đạt)" --> QA["UserTask_QATesting<br/>(QA / Tester kiểm thử)<br/>candidateGroups: TESTER,LEADER"]
    G1 -- "approved == false<br/>(✕ Yêu cầu sửa)" --> RW["UserTask_MemberRework<br/>(Thành viên chỉnh sửa)<br/>assignee: memberAssignee"]
    QA --> G2{"Gateway_QADecision<br/>qaPassed?"}
    G2 -- "qaPassed == true<br/>(✓ Đạt kiểm thử)" --> SVC["ServiceTask_AutoComplete<br/>(delegate: taskCompletionDelegate)<br/>Tự động DONE & Tính tiến độ"]
    G2 -- "qaPassed == false<br/>(✕ Phát hiện lỗi)" --> RW
    RW --> LR
    SVC --> E(["EndEvent_TaskApproved<br/>Hoàn tất"])
```

### 4.2. Ma trận chuyển trạng thái tuần tự bắt buộc (`validateSequentialTransition`)
Hệ thống nghiêm cấm nhảy cóc trạng thái (ví dụ từ `TODO → DONE` hoặc `DOING → DONE`) ở cả Frontend (`validateTaskStepTransition`) lẫn Backend (`TeamFlowService.validateSequentialTransition`):

| Trạng thái hiện tại | Chuẩn hóa | Trạng thái đích hợp lệ | Ghi chú ràng buộc |
| :--- | :--- | :--- | :--- |
| **Cần làm** | `TODO` | `DOING`, `BLOCKED` | Không được nhảy thẳng sang `IN_REVIEW`, `TESTING` hay `DONE`. |
| **Đang thực hiện** | `DOING` | `TODO`, `IN_REVIEW`, `BLOCKED` | Khi nộp duyệt sẽ gọi `POST /api/workflow/tasks/submit` để khởi chạy Camunda và chuyển sang `IN_REVIEW`. |
| **Bị chặn** | `BLOCKED` | `TODO`, `DOING` | Sau khi gỡ vướng mắc phải quay về `DOING` để tiếp tục làm. |
| **Chờ duyệt** | `IN_REVIEW` | `TESTING`, `REWORK`, `DOING` | Bị khóa không được tự ý chuyển sang `DONE`. Chỉ Nhóm trưởng duyệt đạt mới sang `TESTING`, hoặc từ chối về `REWORK`. |
| **Cần sửa lại** | `REWORK` | `DOING`, `IN_REVIEW` | Thành viên chỉnh sửa xong ở `DOING` và nộp duyệt lại (`resubmit`) vào `IN_REVIEW`. |
| **Kiểm thử QA** | `TESTING` | `DONE`, `DOING`, `REWORK` | Tester kiểm thử trên Staging; đạt mới chuyển sang `DONE` qua `ServiceTask_AutoComplete`. |
| **Hoàn thành** | `DONE` | `TESTING`, `DOING` | Có thể mở lại để kiểm thử lại hoặc xử lý phát sinh nếu cần. |

---

## 5. Đặc tả Yêu cầu chức năng (Functional Requirements)

### FR-01: Đăng nhập & Phiên làm việc (`#/login`, `#/auth-callback`)
- **Mô tả:** Hệ thống chỉ cung cấp phương thức **Đăng nhập bằng Google (OAuth 2.0)** trên giao diện người dùng (không hiển thị form mật khẩu cục bộ).
- **Luồng xử lý (`OAuth2AuthenticationSuccessHandler`):**
  1. Người dùng nhấn nút đăng nhập Google → điều hướng qua Spring Security OAuth2 (`/oauth2/authorization/google`).
  2. Sau khi Google xác thực thành công, Backend trích xuất `email`, `name`, `picture`. Nếu tài khoản chưa tồn tại sẽ tự động tạo với `ROLE_STUDENT` và cấp quyền truy cập bộ dự án mẫu (`ensureGoogleUserAccess`).
  3. Sinh JWT Token (`JwtTokenProvider`) và redirect về `/#/auth-callback?token=...&email=...&name=...&role=...&picture=...`.
  4. Frontend lưu thông tin phiên làm việc và điều hướng vào `#/dashboard`.

### FR-02: Tổng quan hệ thống (`#/dashboard`)
- Hiển thị các thẻ KPI tổng hợp: số công việc đang thực hiện, công việc chờ duyệt/QA, công việc hoàn thành, tiến độ Sprint hiện tại.
- Hiển thị danh sách công việc cần chú ý, lịch trình/sự kiện sắp tới và truy cập nhanh vào thẻ công việc qua Quick Drawer.

### FR-03: Quản lý Môn học & Dự án (`#/projects`, `#/project-detail`)
- Phân loại danh sách dự án theo trạng thái: **Tất cả dự án**, **Đang thực hiện**, **Đang lên kế hoạch**, **Đã hoàn thành**; hỗ trợ tìm kiếm theo tên dự án hoặc mã môn học (VD: `CLD301`, `AI3201`, `ADV2104`).
- Tạo dự án mới (chỉ giữ 1 nút hành động rõ ràng, tránh trùng lặp nhãn nút tạo dự án), chỉnh sửa, xóa dự án.
- Trong trang chi tiết dự án: xem thành viên, phân công vai trò (`LEADER` / `MEMBER`), theo dõi tỷ lệ hoàn thành công việc và trao đổi trong **Chat dự án** (`/api/chat/{projectId}`).

### FR-04: Quản lý Mục tiêu lớn / Initiatives (`#/initiatives`)
- Quản lý các mục tiêu chiến lược dài hạn theo từng dự án (lọc theo trạng thái Đang thực hiện / Kế hoạch / Đề xuất / Hoàn thành).
- Tự động tính phần trăm hoàn thành mục tiêu dựa trên các công việc liên kết (VD: `BGO-101`, `BGO-102`).
- Đồng bộ màu sắc nút hành động (`+ Tạo mục tiêu mới`) nhất quán với Theme đang chọn.

### FR-05: Quản lý Chu kỳ Sprint & Backlog (`#/sprints`, `#/backlog`)
- Tạo mới, kích hoạt, đóng và theo dõi tiến độ từng Sprint (ngày bắt đầu, ngày kết thúc, Sprint Goal, tổng Story Points).
- Sắp xếp và lọc công việc tồn đọng (Backlog) theo Epic, loại Issue (`TASK`, `STORY`, `BUG`), mức độ ưu tiên và đưa công việc vào Sprint.

### FR-06: Bảng Sprint & Kéo thả / Danh sách (`#/sprint-board`)
- Chuyển đổi qua lại giữa 2 chế độ xem: **Bảng (Kanban 5 cột + Rework)** và **Danh sách**.
- Bộ lọc nhanh: **Toàn nhóm** / **Việc của tôi**, lọc theo thành viên và tìm kiếm từ khóa ngay trên Bảng Sprint.
- Khi kéo thẻ hoặc đổi trạng thái trên Bảng: áp dụng kiểm tra tuần tự (hiển thị cảnh báo lỗi rõ ràng nếu cố tình kéo từ `TODO` sang `DONE`).

### FR-07: Quản lý Công việc, Quick Drawer & Chi tiết (`#/issues`, `#/my-tasks`, `#/issue-detail`, `#/create-task`)
- **Quick Drawer (Ngăn xem nhanh bên phải):**
  - Hiển thị loại công việc (`TASK`/`STORY`/`BUG`), mã thẻ (`BGO-101`), trạng thái hiện tại, nút hành động phê duyệt nhanh khi ở bước `IN_REVIEW` hoặc `TESTING`.
  - Hiển thị thông tin **Người phụ trách, Mức ưu tiên, Sprint, Story Points, Hạn hoàn thành, Dự án, Mô tả, Tiêu chí nghiệm thu (Acceptance Criteria)**.
  - **Nhúng thông tin Kho mã nguồn Git liên kết:** hiển thị tên kho mã nguồn, nhánh làm việc, Pull Request / commit liên quan để Nhóm trưởng kiểm tra đối chiếu ngay khi duyệt bài mà không phải rời khỏi ngăn Drawer.
  - Phần **Trao đổi & Bình luận** để phản hồi trực tiếp trên thẻ công việc.
- **Tạo / Chỉnh sửa công việc:** hỗ trợ gán Epic, Sprint, Người phụ trách, Story Points, Checklist công việc con và đính kèm tài liệu qua MinIO.

### FR-08: Trung tâm Quy trình & Hộp thư Phê duyệt (`#/workflow`)
- Hiển thị sơ đồ **5 giai đoạn chuẩn của công việc**: `1. Cần làm` → `2. Đang thực hiện` → `3. Chờ duyệt` → `4. Kiểm thử` → `5. Hoàn thành` (có nút thu gọn/mở rộng sơ đồ; không hiển thị các nhãn kỹ thuật nội bộ như trạng thái kết nối Camunda hay tên chủ dự án gây nhiễu cho người dùng cuối).
- **Hộp thư phê duyệt** gồm các tab lọc: **Chờ duyệt (`IN_REVIEW`)**, **Kiểm thử QA (`TESTING`)**, **Cần sửa lại (`REWORK`)**, **Tất cả**.
- Nút thao tác gọn rõ trên từng dòng phê duyệt: **`✓` (Duyệt đạt / Đạt QA)**, **`✕` (Từ chối / Yêu cầu sửa)** và **`Xem` (Mở chi tiết & kho mã nguồn đối chiếu)**.

### FR-09: Quản lý Kho mã nguồn Git (`#/repositories`, `#/repo-detail`)
- Liệt kê các repository GitHub gắn với từng dự án (VD: `REPO-01`..`REPO-04`), thông tin nhánh, danh sách Commit và Pull Request đang mở/đã merge.
- Cho phép liên kết nhanh nhánh/PR vào Task để phục vụ bước Review & QA.

### FR-10: Báo cáo, Thành viên & Thông báo (`#/reports`, `#/members`, `#/notifications`)
- **Báo cáo (`#/reports`):** thống kê khối lượng Story Points hoàn thành, phân bổ trạng thái công việc theo thành viên và theo Sprint.
- **Thành viên (`#/members`):** danh bạ thành viên tham gia dự án, vai trò chuyên môn và phân bổ công việc.
- **Thông báo (`#/notifications`):** chuông thông báo trên thanh Topbar hiển thị số thông báo chưa đọc và danh sách sự kiện giao việc/phê duyệt/bình luận.

### FR-11: Cá nhân hóa, Ngôn ngữ & Giao diện (`#/settings` & Topbar)
- **Thanh Topbar góc phải (cạnh thông tin cá nhân):** bố trí trực tiếp nút chuyển nhanh **Ngôn ngữ (`VI / EN`)**, **Theme màu / Giao diện**, **Chuông thông báo** và **Menu Hồ sơ cá nhân** giúp đổi mọi lúc mà không cần vào trang Cài đặt.
- **Trang Cài đặt (`#/settings`):** chia 2 cột gồm:
  - Hồ sơ cá nhân (Họ tên, Email, Vị trí chuyên môn, SĐT/Telegram, Bio, vai trò theo từng dự án).
  - **8 Bộ Theme màu sắc** (Xanh dương gốc, Xanh rêu - Lá rơi, Hồng - Hoa anh đào, Đỏ rượu - Cherry, v.v.) + **Công tắc Bật/Tắt hiệu ứng nền** (hiệu ứng hoa rơi / lá rơi luôn nằm ở lớp nền `z-index` phía sau nội dung, không che chữ hay cản thao tác).
- **Quy tắc ngôn ngữ nghiêm ngặt:** Khi chọn **Tiếng Việt**, toàn bộ nhãn hiển thị phải thuần Tiếng Việt (không kèm chú thích tiếng Anh trong ngoặc đơn); khi chọn **English**, toàn bộ giao diện hiển thị thuần Tiếng Anh. Giao diện tối giản, không dùng các sticker/icon thừa (như icon tia sét ở tiến độ Sprint hay tam giác chấm than ở danh sách chú ý).

---

## 6. Quy tắc nghiệp vụ trọng yếu (Business Rules)

| Mã quy tắc | Tên quy tắc | Mô tả chi tiết |
| :--- | :--- | :--- |
| **BR-01** | **Tuần tự 5 bước** | Mọi công việc phải đi qua lần lượt `TODO → DOING → IN_REVIEW → TESTING → DONE`; mọi yêu cầu nhảy cóc qua API (`PATCH /api/tasks/{id}/status`) hoặc thao tác UI đều bị từ chối với thông báo lỗi cụ thể. |
| **BR-02** | **Khóa quy trình khi đang Review/Rework** | Khi Task đang trong quy trình Camunda (`IN_REVIEW` hoặc `REWORK`), hệ thống khóa quyền đổi trực tiếp sang `DONE`; bắt buộc phải qua bước Review của Leader và Kiểm thử QA (`TESTING`). |
| **BR-03** | **Đối chiếu mã nguồn khi Review** | Thẻ công việc ở trạng thái `IN_REVIEW` cần hiển thị liên kết nhánh Git / PR trong Drawer/Hộp thư phê duyệt để Reviewer kiểm chứng code trước khi bấm `✓`. |
| **BR-04** | **Vòng lặp sửa lỗi (Rework Loop)** | Nếu Leader từ chối (`approved=false`) hoặc QA phát hiện lỗi (`qaPassed=false`), Camunda chuyển Task về `UserTask_MemberRework` (`REWORK`) để thành viên sửa rồi nộp duyệt lại (`resubmit`) về Leader Review. |
| **BR-05** | **Tự động hoàn tất qua Service Task** | Chỉ khi QA xác nhận đạt (`qaPassed=true`), Camunda thực thi `ServiceTask_AutoComplete` (`${taskCompletionDelegate}`) để chuyển Task sang `DONE` và tính lại tiến độ dự án. |
| **BR-06** | **Phân quyền chỉnh sửa công việc** | Chỉ `ADMIN`, `LEADER` của dự án chứa Task, hoặc `assignedTo` của chính Task đó mới được gọi API sửa thông tin/trạng thái (`@projectSecurity.canEditTask`). |
| **BR-07** | **Nhất quán màu sắc Theme** | Mọi nút CTA chính, badge trạng thái nổi bật và điểm nhấn UI phải kế thừa biến CSS của bộ Theme đang chọn, không hardcode màu đen/lệch tông. |
| **BR-08** | **Thuần ngữ VI / EN & Tối giản UI** | Không trộn song ngữ trong cùng một nhãn khi đã chọn 1 ngôn ngữ; loại bỏ sticker trang trí không mang thông tin chức năng. |
| **BR-09** | **Hiệu ứng nền không cản tương tác** | Hiệu ứng hoa/lá rơi phải chạy ở tầng nền (`pointer-events: none`, nằm sau lớp nội dung/chữ) và có nút Tắt/Bật lưu trạng thái theo trình duyệt. |

---

## 7. Yêu cầu phi chức năng (Non-Functional Requirements)

1. **Bảo mật & Toàn vẹn:**
   - JWT Token xác thực cho toàn bộ API nghiệp vụ (`/api/projects/**`, `/api/tasks/**`, `/api/workflow/**`, `/api/documents/**`).
   - API công khai giới hạn ở `/api/auth/**`, tài nguyên tĩnh `/` và OpenAPI `/v3/api-docs/**`, `/swagger-ui/**`.
   - Không lưu cứng thông tin mật khẩu/secret thật khi triển khai Staging/Production (phải cấu hình qua biến môi trường).
2. **Chất lượng kiểm thử Backend:**
   - Duy trì bộ kiểm thử đơn vị & tích hợp JUnit + JaCoCo với độ phủ cao trên các service lõi (`WorkflowService`, `ProjectSecurityService`, `TeamFlowService`, `DocumentServiceImpl`).
3. **Khả năng phản hồi & Tương thích:**
   - Frontend React SPA chạy mượt trên trình duyệt desktop và tablet; tách module rõ ràng (`components/`, `pages/`, `utils/`, `i18n/`, `data/`) thay vì dồn một tệp HTML đơn lẻ.

---

## 8. Danh mục API cốt lõi phục vụ đối chiếu Kiểm thử (QA Reference)

| Nhóm API | Endpoint tiêu biểu | Mục đích |
| :--- | :--- | :--- |
| **Xác thực** | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`, Google OAuth2 callback | Cấp JWT và lấy hồ sơ phiên hiện tại |
| **Dự án & Nhóm** | `GET/POST /api/projects`, `PUT/DELETE /api/projects/{id}`, `/api/projects/{id}/members/**` | CRUD dự án và phân quyền `LEADER`/`MEMBER` |
| **Sprint & Repo** | `/api/sprints/**`, `/api/repositories/**`, `/api/events/**`, `/api/chat/{projectId}` | Quản lý Sprint, kho Git, lịch sự kiện và chat nhóm |
| **Công việc** | `GET/POST /api/tasks`, `PUT /api/tasks/{id}`, `PATCH /api/tasks/{id}/status`, `DELETE /api/tasks/{id}` | Tạo, sửa, đổi trạng thái tuần tự |
| **Camunda Workflow** | `POST /api/workflow/tasks/submit`, `GET .../pending-review`, `POST .../{id}/review`, `GET .../pending-testing`, `POST .../{id}/qa`, `GET .../pending-rework`, `POST .../{id}/resubmit`, `GET .../instances/{id}/history` | Điều khiển vòng đời duyệt 5 bước trên Camunda |
| **Tài liệu (MinIO)** | `POST /api/documents/upload`, `GET /api/documents/download/{id}`, `GET /api/documents/history`, `/latest` | Quản lý tệp đính kèm & phiên bản tài liệu |

---

## 9. Tiêu chí nghiệm thu dành cho QA / Tester trên môi trường Staging

1. **Kiểm thử luồng OAuth2:** Đăng nhập thành công bằng tài khoản Google Test User trên domain Staging, nhận JWT và vào được Dashboard mà không lỗi `redirect_uri_mismatch`.
2. **Kiểm thử quy trình 5 bước:**
   - Tạo Task mới (`TODO`) → thử kéo/gọi API nhảy thẳng sang `DONE` ⇒ **Phải bị chặn**.
   - Chuyển `TODO → DOING` → Nộp duyệt (`IN_REVIEW`) ⇒ Xuất hiện trong Hộp thư phê duyệt tab Chờ duyệt.
   - Nhóm trưởng bấm `✕` (Từ chối) ⇒ Chuyển về `REWORK`, chỉnh sửa và nộp lại ⇒ Quay lại `IN_REVIEW`.
   - Nhóm trưởng bấm `✓` (Duyệt đạt) ⇒ Chuyển sang `TESTING` (Kiểm thử QA).
   - Tester xác nhận đạt (`✓`) tại bước `TESTING` ⇒ Camunda tự động chuyển Task sang `DONE`.
3. **Kiểm thử UI/UX & Đa ngôn ngữ:**
   - Chuyển đổi `VI ↔ EN` ngay trên góc phải Topbar: toàn bộ chữ chuyển chuẩn 1 ngôn ngữ duy nhất, không còn chữ lồng ngoặc tiếng Anh ở bản tiếng Việt.
   - Đổi đủ 8 Theme màu + Tắt/Bật hiệu ứng hoa/lá rơi: không lệch màu nút tạo mục tiêu/dự án, hoa lá không đè lên chữ.
   - Kiểm tra hiển thị phần **Kho mã nguồn** trong Quick Drawer của thẻ Task ở trạng thái `IN_REVIEW`.
