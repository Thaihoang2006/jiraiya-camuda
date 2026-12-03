#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Tạo Swap 2GB (tránh tràn RAM trên Azure VM B1s/B2s khi build) ==="
if [ ! -f /swapfile ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

echo "=== 2. Cài đặt Docker & Docker Compose Plugin ==="
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi

echo "=== 3. Cài đặt Nginx & Certbot (cho HTTPS tùy chọn) ==="
sudo apt-get update -y
sudo apt-get install -y nginx certbot python3-certbot-nginx git

sudo cp deploy/nginx-stagging.conf /etc/nginx/sites-available/jiraiya-stagging
sudo ln -sf /etc/nginx/sites-available/jiraiya-stagging /etc/nginx/sites-enabled/jiraiya-stagging
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx

echo "=== 4. Chuẩn bị file biến môi trường .env.stagging ==="
if [ ! -f .env.stagging ]; then
  cp .env.stagging.example .env.stagging
  echo "Đã tạo .env.stagging từ mẫu. Hãy chỉnh sửa mật khẩu/OAuth trước khi chạy Docker Compose!"
fi

echo "Hoàn tất cài đặt nền tảng. Chạy lệnh sau để khởi động Staging:"
echo "  sudo docker compose --env-file .env.stagging -f docker-compose.stagging.yml up -d --build"
