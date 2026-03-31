#!/bin/bash
set -e

echo "=== 开始部署 My-App 项目 ==="

# 清理旧项目
cd /opt
rm -rf my-app
mkdir -p my-app
cd my-app

# 解压项目
echo "正在解压项目..."
tar -xzf /tmp/my-app-lite.tar.gz --strip-components=1

# 创建环境文件
echo "正在配置环境..."
cat > .env << 'EOF'
DATABASE_URL=postgresql://postgres:postgres@db:5432/club_recruitment
NEXTAUTH_SECRET=your-secret-key-change-this
NEXTAUTH_URL=http://150.158.141.183:3000
EOF

# 使用 Docker Compose 部署
echo "正在构建并启动服务..."
docker-compose down 2>/dev/null || true
docker-compose up -d --build

# 等待数据库启动
echo "等待数据库启动..."
sleep 10

# 执行数据库迁移
echo "执行数据库迁移..."
docker-compose exec -T app npx prisma migrate deploy || echo "迁移可能已存在"

# 显示状态
echo ""
echo "=== 部署完成 ==="
echo "应用访问地址: http://150.158.141.183:3000"
docker-compose ps
