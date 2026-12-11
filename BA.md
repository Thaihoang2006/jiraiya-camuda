# TÀI LIỆU PHÂN TÍCH NGHIỆP VỤ (BUSINESS ANALYSIS — BA)
## Hệ thống Quản trị Dự án Agile/Scrum & Điều phối Quy trình Jiraiya (TeamFlow Core)

> Tài liệu mô tả đặc tả nghiệp vụ, tác nhân (Actors), ma trận phân quyền, luồng xử lý và các quy tắc ràng buộc dữ liệu của hệ thống **Jiraiya** (`com.example.jiraiya`).

---

## 1. Tác nhân hệ thống (Actors & Roles)

### 1.1. Vai trò cấp hệ thống (System Roles)
| Vai trò | Mô tả | Quyền đặc thù |
| :--- | :--- | :--- |
| **`ROLE_ADMIN`** | Quản trị viên hệ thống | Truy cập toàn bộ dự án, Swagger/OpenAPI Docs, quản trị bảo mật & cấu hình. |
| **`ROLE_LECTURER`** | Giảng viên hướng dẫn | Xem tiến độ toàn bộ đồ án/dự án phục vụ theo dõi và chấm điểm. |
| **`ROLE_STUDENT`** | Sinh viên / Người dùng (mặc định khi đăng ký) | Tạo dự án mới (mặc định là Chủ dự án) hoặc tham gia các dự án được mời; mọi tài khoản tự đăng ký đều bị khóa cứng về `ROLE_STUDENT`. |

### 1.2. Vai trò ngữ cảnh theo từng Dự án (Project-Level Contextual RBAC — 3 cấp)
Một người dùng có thể giữ vai trò khác nhau ở từng dự án khác nhau:

1. **Chủ dự án (`LEADER`)**: Người khởi tạo dự án (`Project.leaderUsername`) hoặc được chuyển quyền Chủ dự án. Là chủ sở hữu cao nhất trong phạm vi dự án đó.
2. **Phó dự án (`DEPUTY`)**: Thành viên đang hoạt động (`ACTIVE`) được **Chủ dự án trực tiếp bổ nhiệm** qua thao tác *Cấp Phó dự án* (và có thể bị *Thu hồi Phó dự án* bất cứ lúc nào). Có quyền điều phối gần tương đương Chủ dự án để chia sẻ khối lượng quản lý Sprint, phân công công việc, kiểm duyệt và quản lý thành viên thường.
3. **Thành viên (`MEMBER`)**: Thành viên tham gia thực thi công việc được giao trong dự án.

---

## 2. Ma trận Phân quyền Chi tiết (Permission Matrix)

| Nhóm chức năng | Hành động cụ thể | Chủ dự án (`LEADER`) | Phó dự án (`DEPUTY`) | Thành viên (`MEMBER`) | Chưa đồng ý (`PENDING`) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Dự án** | Xem dữ liệu dự án (Tasks, Sprints, Tài nguyên) | ✅ | ✅ | ✅ | ❌ (Ẩn hoàn toàn) |
| | Chỉnh sửa thông tin dự án | ✅ | ❌ | ❌ | ❌ |
| | Xóa dự án | ✅ | ❌ | ❌ | ❌ |
| **Thành viên** | Mời thành viên mới (`MEMBER`) | ✅ | ✅ | ❌ | ❌ |
| | Bổ nhiệm / Thu hồi Phó dự án (`DEPUTY`) | ✅ | ❌ | ❌ | ❌ |
| | Chuyển quyền Chủ dự án (`LEADER`) | ✅ | ❌ | ❌ | ❌ |
| | Xóa Thành viên thường (`MEMBER`) | ✅ | ✅ | ❌ | ❌ |
| | Xóa Phó dự án (`DEPUTY`) / Chủ dự án | Chỉ xóa được `DEPUTY` | ❌ | ❌ | ❌ |
| | Đồng ý / Từ chối lời mời tham gia dự án | — | — | — | ✅ (Chỉ bản thân) |
| **Chu kỳ Sprint** | Xem danh sách Sprint & Bảng Sprint | ✅ | ✅ | ✅ | ❌ |
| | Tạo / Sửa / Bắt đầu / Đóng / Xóa Sprint | ✅ | ✅ | ❌ | ❌ |
| **Công việc (Tasks)** | Xem danh sách công việc trong dự án | ✅ | ✅ | ✅ | ❌ |
| | Tạo & Giao công việc / Xóa công việc | ✅ | ✅ | ❌ | ❌ |
| | Sửa toàn bộ thông tin công việc (tiêu đề, mô tả, SP, hạn, người làm) | ✅ | ✅ | ❌ | ❌ |
| | Sửa **Link nguồn / Nhánh / Tài nguyên** của việc **được giao** | ✅ | ✅ | ✅ | ❌ |
| | Chuyển trạng thái thực thi (`Cần làm → Đang làm → Chờ duyệt` / `Bị chặn`) | ✅ (khi là người làm) | ✅ (khi là người làm) | ✅ (chỉ việc của mình) | ❌ |
| | Tick Checklist nghiệm thu & Bình luận | ✅ | ✅ | ✅ | ❌ |
| | Duyệt & Kiểm thử (`Chờ duyệt → Kiểm thử → Hoàn thành` hoặc trả về `Cần sửa`) | ✅ | ✅ | ❌ | ❌ |
| **Tài nguyên & Liên kết** | Xem & Mở liên kết tài liệu (Drive, Figma, Notion, Git...) | ✅ | ✅ | ✅ | ❌ |
| | Thêm / Sửa / Gỡ liên kết tài nguyên | ✅ | ✅ | ❌ | ❌ |

---

## 3. Quy trình Nghiệp vụ & Quy tắc Ràng buộc (Business Rules)

### BR-01: Quy trình Mời Thành viên & Xác nhận Tham gia
1. Chủ dự án hoặc Phó dự án gửi lời mời bằng username/email (trạng thái khởi tạo là `PENDING`; hệ thống tạo thông báo trong app và gửi email nếu bật SMTP).
2. Khi thành viên đang ở trạng thái `PENDING`:
   - **Không thấy dự án** và các task/sprint/tài nguyên thuộc dự án đó trên giao diện và API.
   - **Không thể được giao công việc** (bị ẩn khỏi dropdown giao việc và bị API `createTask`/`updateTask` từ chối).
   - **Không thể được bổ nhiệm làm Phó dự án**.
3. Thành viên nhận lời mời trên Topbar hoặc trang Dự án:
   - Bấm **Đồng ý (`accept=true`)**: chuyển trạng thái thành `ACTIVE`, truy cập đầy đủ dự án và gửi thông báo cho Chủ dự án.
   - Bấm **Từ chối (`accept=false`)**: xóa khỏi danh sách thành viên dự án và thông báo cho Chủ dự án.

### BR-02: Quy trình Bổ nhiệm & Thu hồi Phó dự án
1. Chỉ **Chủ dự án (`LEADER`)** (hoặc `ADMIN`) được phép gọi `PUT /api/projects/{id}/members/{memberId}/role?role=DEPUTY|MEMBER`.
2. Hệ thống gửi **Thông báo tức thì** cho thành viên khi được cấp quyền Phó dự án hoặc khi bị thu hồi về Thành viên.
3. Trong đồng bộ thời gian thực (4 giây/lần), giao diện và quyền thao tác của người dùng tự động cập nhật theo vai trò mới mà không cần đăng xuất.
4. Chủ dự án không thể tự hạ cấp chính mình xuống `MEMBER`/`DEPUTY` nếu chưa chuyển quyền `LEADER` cho người khác; Phó dự án không thể xóa Chủ dự án hoặc Phó dự án khác.

### BR-03: Ràng buộc Công việc & Chu kỳ Sprint
1. **Công việc bắt buộc thuộc một Dự án**: Nếu người dùng chưa tạo hoặc chưa tham gia dự án nào, nút tạo việc bị vô hiệu hóa kèm cảnh báo; form không cho lưu khi chưa chọn dự án.
2. **Dữ liệu tên hợp lệ**: Tên dự án, tên công việc, tên Sprint, tên tài nguyên không được để trống hoặc chỉ chứa khoảng trắng; khi không hợp lệ phải báo lỗi rõ ràng trên UI và ở tầng Service.
3. **Ràng buộc ngày Sprint**:
   - Ngày bắt đầu (`startDate`) khi tạo mới không được nhỏ hơn ngày hiện tại.
   - Ngày kết thúc (`endDate`) không được nhỏ hơn ngày bắt đầu.
4. **Giới hạn chỉnh sửa của Thành viên (`MEMBER`)**:
   - Khi mở công việc được giao cho mình, `MEMBER` chỉ được sửa **Link nguồn (`prUrl`)**, **Nhánh/mục tham chiếu (`branchName`)**, **Tài nguyên (`repoId`)**, tick checklist, gửi bình luận và cập nhật trạng thái thực hiện (`TODO → DOING → IN_REVIEW` / `BLOCKED`).
   - Mọi nỗ lực thay đổi các trường quản lý (`title`, `description`, `assignedTo`, `priority`, `storyPoints`, `dueDate`, `sprintId`) từ API đều bị từ chối bằng `BusinessException`.

### BR-04: Vòng đời Công việc 5 Bước (Camunda BPMN 2.0)
Luồng chuẩn tuần tự: **`TODO` (Cần làm) → `DOING` (Đang thực hiện) → `IN_REVIEW` (Chờ duyệt) → `TESTING` (Kiểm thử) → `DONE` (Hoàn thành)** (kèm nhánh **`BLOCKED`** và **`REWORK`** khi bị trả về sửa):
- Không cho phép kéo thả/chuyển trạng thái nhảy cóc (ví dụ từ `TODO` nhảy thẳng sang `DONE`).
- Bước `TODO → DOING → IN_REVIEW` thuộc quyền **Người được giao việc**.
- Bước `IN_REVIEW → TESTING → DONE` hoặc trả về sửa thuộc quyền **Chủ dự án (`LEADER`), Phó dự án (`DEPUTY`), hoặc Người giao việc**.

### BR-05: Quản lý Tài nguyên & Liên kết Đa ngành
- Hỗ trợ mọi nền tảng: Google Drive, Figma, Notion, Canva, Docs/Sheet, GitHub/GitLab, Website khác.
- Trường URL bắt buộc là đường dẫn hoàn chỉnh hợp lệ (`http://` hoặc `https://` kèm tên miền/IP/`localhost` hợp lệ, không khoảng trắng); chặn lưu nếu chỉ để mặc định `https://`.
- Trang chi tiết tài nguyên hiển thị thông tin phân loại, liên kết dự án, nút sao chép/mở URL và danh sách công việc trong dự án liên quan.

### BR-06: Hệ thống Thông báo & Đồng bộ Thời gian thực
- Đồng bộ tự động mỗi **4 giây** giữa Backend và Frontend qua `syncFromBackend`.
- Phân tách thông báo theo vai trò:
  - **Thành viên**: nhận thông báo khi được mời vào dự án, được giao việc mới, việc được duyệt/từ chối/hoàn thành, hoặc khi được cấp/thu hồi quyền Phó dự án.
  - **Chủ dự án & Phó dự án**: nhận thông báo gom nhóm theo từng công việc (`upsertTaskNotification`) khi thành viên nhận việc, bắt đầu làm, gửi chờ duyệt, kiểm thử lỗi hoặc hoàn thành để tránh trùng lặp/spam.

### BR-07: Bảo mật & Chống Tấn công (`SecurityShieldFilter`)
- Xác thực Stateless JWT (`JwtAuthenticationFilter`), mật khẩu mã hóa BCrypt, không sử dụng `JWT_SECRET` mặc định cứng trong mã nguồn ở môi trường triển khai.
- Chặn IDOR theo dự án ở mọi endpoint REST (`/api/projects`, `/api/tasks`, `/api/sprints`, `/api/repositories`, `/api/workflow`).
- `SecurityShieldFilter` tự động phát hiện và khóa tạm thời các request dò quét/SQLi/XSS/tấn công bất thường, đồng thời giữ ngưỡng an toàn cho thao tác F5/đồng bộ hợp lệ của người dùng thật.
