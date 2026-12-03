# Hướng dẫn dựng Staging trên Azure Virtual Machine (Cách B)

Tài liệu hướng dẫn từng bước đưa Jiraiya lên **Azure VM (Ubuntu)** bằng **Docker Compose** (`App + MySQL 8 + MinIO + Nginx`).

---

## Phần 1. Tạo máy ảo Ubuntu trên Microsoft Azure

1. Trên **Azure Portal** (`portal.azure.com`), chọn **Virtual machines → Create → Azure virtual machine**.
2. Cấu hình gợi ý cho Azure for Students (\$100 credit):
   - **Image:** `Ubuntu Server 24.04 LTS` (hoặc `22.04 LTS`)
   - **Size:** `Standard_B1s` (miễn phí 750 giờ/tháng) hoặc `Standard_B2s` (4 GB RAM chạy nhanh hơn khi build Docker)
   - **Authentication type:** `SSH public key` (tải file `.pem` về máy để kết nối)
3. Tab **Networking** (hoặc sau khi tạo vào **Network settings**): mở các Inbound ports:
   - `22` (SSH)
   - `80` (HTTP)
   - `443` (HTTPS)
   - `8081` (Tùy chọn nếu test trực tiếp qua IP:8081 mà chưa qua Nginx)

---

## Phần 2. Cài đặt & Khởi chạy trên Azure VM

1. Kết nối SSH vào VM:
   ```bash
   ssh -i <duong-dan-file.pem> azureuser@<PUBLIC_IP_CUA_VM>
   ```
2. Clone code nhánh `stagging` về VM:
   ```bash
   git clone -b stagging https://github.com/Thaihoang2006/jiraiya-camuda.git
   cd jiraiya-camuda
   ```
3. Chạy script cài đặt tự động (Swap 2GB, Docker, Nginx, `.env.stagging`):
   ```bash
   bash deploy/azure-vm-setup.sh
   ```
4. Sửa mật khẩu DB / MinIO trong `.env.stagging`:
   ```bash
   nano .env.stagging
   ```
   > Nếu Tester chỉ tự tạo tài khoản & đăng nhập bằng form **Đăng ký / Đăng nhập** trên web, bạn chưa cần điền `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` thật ngay.
5. Khởi chạy toàn bộ container Staging:
   ```bash
   sudo docker compose --env-file .env.stagging -f docker-compose.stagging.yml up -d --build
   ```
6. Kiểm tra log khởi động:
   ```bash
   sudo docker compose -f docker-compose.stagging.yml logs -f app
   ```
   Khi thấy `Started DemoApplication`, bạn có thể gửi link **`http://<PUBLIC_IP_CUA_VM>`** (qua Nginx port 80) hoặc **`http://<PUBLIC_IP_CUA_VM>:8081`** cho Tester vào tự đăng ký tài khoản, tự tạo dự án và test ngay.

---

## Phần 3. Bật HTTPS miễn phí không cần mua tên miền (nếu muốn dùng thêm Google Login)

Google OAuth2 yêu cầu URL redirect là HTTPS khi không chạy trên `localhost`. Bạn có thể dùng tên miền tự động trỏ IP miễn phí qua `sslip.io`:
1. Đổi `server_name _;` trong `/etc/nginx/sites-available/jiraiya-stagging` thành `server_name <PUBLIC_IP>.sslip.io;` (ví dụ `20.12.34.56.sslip.io`, thay dấu `.` hoặc giữ nguyên theo cú pháp `<IP>.sslip.io`) và `sudo systemctl reload nginx`.
2. Cấp chứng chỉ SSL Let's Encrypt miễn phí:
   ```bash
   sudo certbot --nginx -d <PUBLIC_IP>.sslip.io
   ```
3. Vào **Google Cloud Console → OAuth 2.0 Client ID**:
   - **Authorized JavaScript origins:** `https://<PUBLIC_IP>.sslip.io`
   - **Authorized redirect URIs:** `https://<PUBLIC_IP>.sslip.io/login/oauth2/code/google`
4. Điền `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET` vào `.env.stagging` rồi khởi động lại:
   ```bash
   sudo docker compose --env-file .env.stagging -f docker-compose.stagging.yml up -d app
   ```

---

## Phần 4. Bật tự động Deploy qua GitHub Actions (Tùy chọn)

File `.github/workflows/deploy-stagging.yml` mặc định sẽ chạy test + build kiểm tra code mỗi khi push vào `stagging`. Để tự động SSH deploy vào Azure VM sau khi test pass:
1. Vào GitHub Repo → **Settings → Secrets and variables → Actions**:
   - **Variables:** thêm `AZURE_DEPLOY_ENABLED` = `true` (và `AZURE_APP_DIR` = `/home/azureuser/jiraiya-camuda`).
   - **Secrets:** thêm `AZURE_VM_HOST` (Public IP), `AZURE_VM_USER` (`azureuser`), `AZURE_VM_SSH_KEY` (nội dung private key `.pem`).
