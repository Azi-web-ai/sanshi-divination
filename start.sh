#!/bin/bash

# 三式问事助手 - 快速启动脚本

echo "🔮 三式问事助手 - 快速启动"
echo "================================"

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    exit 1
fi

# 检查 PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL 未安装，建议使用 Docker 启动数据库"
    echo "   或运行: docker-compose up -d"
fi

# 检查 .env 文件
if [ ! -f .env ]; then
    echo "📝 创建 .env 文件..."
    cp .env.example .env
    echo "⚠️  请编辑 .env 文件，填入必要的配置信息"
    echo "   特别是 DEEPSEEK_API_KEY 和 DATABASE_URL"
    read -p "按 Enter 继续..."
fi

# 安装依赖
echo "📦 安装依赖..."
npm install

# 生成 Prisma Client
echo "🔧 生成 Prisma Client..."
npx prisma generate

# 检查数据库连接
echo "🔍 检查数据库连接..."
if npx prisma db pull &> /dev/null; then
    echo "✅ 数据库连接成功"
else
    echo "⚠️  数据库连接失败，请检查配置"
    echo "   如果使用 Docker，请运行: docker-compose up -d"
    read -p "是否继续启动开发服务器？(y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 运行数据库迁移
echo "🗄️  运行数据库迁移..."
npx prisma migrate dev --name init || echo "⚠️  迁移可能已存在，继续启动..."

# 可选：填充测试数据
read -p "是否填充测试数据？(y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌱 填充测试数据..."
    npm run db:seed
fi

# 启动开发服务器
echo "🚀 启动开发服务器..."
echo "📱 访问 http://localhost:3000"
echo "================================"
npm run dev