# 三式问事助手

基于中国传统术数「三式」（奇门遁甲、大六壬、太乙神数）的 AI 决策参考工具。

## 项目简介

「三式问事助手」是一个融合传统文化与现代 AI 技术的 Web 应用。通过智能匹配奇门遁甲、大六壬、太乙神数三种方法，为用户的决策提供多角度的参考分析。

**核心特点：**

- 🔮 **智能匹配**：根据问题类型自动选择最合适的术数方法
- 🎯 **结构化分析**：提供象意分析、趋势判断、风险点、行动建议等结构化内容
- 🛡️ **安全可靠**：内置安全规则，高风险问题会提醒用户寻求专业帮助
- 📱 **现代化界面**：响应式设计，支持移动端访问
- 📝 **历史记录**：保存问事历史，方便回顾和对比

## 技术栈

- **前端**: Next.js 14 + TypeScript + Tailwind CSS + shadcn/ui
- **后端**: Next.js API Routes + Prisma ORM
- **数据库**: PostgreSQL
- **AI**: DeepSeek API (OpenAI-compatible)
- **部署**: Docker + Docker Compose

## 快速开始

### 前置要求

- Node.js 18+ 
- PostgreSQL 15+
- DeepSeek API Key

### 本地开发

1. **克隆项目**

```bash
git clone <repository-url>
cd 三式问数
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

复制 `.env.example` 到 `.env` 并填写配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
# DeepSeek API Configuration
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat

# Database Configuration
DATABASE_URL="postgresql://postgres:password@localhost:5432/sanshi_divination?schema=public"
```

4. **设置数据库**

```bash
# 生成 Prisma Client
npx prisma generate

# 运行数据库迁移
npx prisma migrate dev --name init

# （可选）填充测试数据
npx prisma db seed
```

5. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:3000

### Docker 部署

1. **配置环境变量**

创建 `.env` 文件（同上）

2. **启动服务**

```bash
docker-compose up -d
```

3. **查看日志**

```bash
docker-compose logs -f
```

4. **停止服务**

```bash
docker-compose down
```

## 使用指南

### 首次问事

1. 访问首页，点击「开始问事」
2. 输入您的问题（支持自然语言）
3. 系统自动分析问题类型并推荐方法
4. 补充必要的背景信息
5. 获得结构化的分析建议

### 问题类型支持

- **行动决策**：该怎么做、什么时候做、谈判合作等
- **结果预测**：会不会成、后续发展、人际关系等  
- **趋势判断**：行业趋势、市场大势、长期规划等

### 方法说明

- **奇门遁甲**：擅长分析行动决策、时机选择、方位判断
- **大六壬**：擅长预测结果走向、人际关系发展
- **太乙神数**：擅长分析宏观趋势、长期周期

### 安全规则

系统内置安全规则，对以下问题会特别提醒：

- 医疗健康问题
- 法律诉讼问题
- 金融投资问题
- 心理危机问题

## 项目结构

```
三式问数/
├── app/                      # Next.js App Router
│   ├── page.tsx             # 首页
│   ├── consult/             # 问事页面
│   │   ├── page.tsx         # 问事流程页
│   │   └── [id]/            # 结果展示页
│   ├── history/             # 历史记录
│   │   └── page.tsx
│   ├── api/                 # API 路由
│   │   ├── ai/              # AI 相关 API
│   │   └── consultations/   # 问事记录 API
│   └── globals.css          # 全局样式
├── components/               # React 组件
│   └── ui/                  # UI 组件
├── lib/                      # 工具库
│   ├── ai.ts               # AI 相关逻辑
│   ├── classifier.ts       # 问题分类
│   ├── methodSelector.ts   # 方法选择
│   ├── safety.ts           # 安全规则
│   └── prisma.ts           # Prisma 客户端
├── prisma/                   # Prisma 配置
│   └── schema.prisma       # 数据库模型
├── public/                   # 静态资源
├── Dockerfile               # Docker 配置
├── docker-compose.yml       # Docker Compose 配置
└── README.md               # 项目说明
```

## API 接口

### 问题分类 API

```http
POST /api/ai/classify
Content-Type: application/json

{
  "question": "我这次面试能不能通过？"
}
```

### 生成分析 API

```http
POST /api/ai/generate
Content-Type: application/json

{
  "originalQuestion": "我这次面试能不能通过？",
  "classification": { ... },
  "selectedMethods": ["qimen"],
  "userContext": { ... }
}
```

### 问事记录 API

```http
GET /api/consultations
POST /api/consultations
GET /api/consultations/:id
PATCH /api/consultations/:id
DELETE /api/consultations/:id
```

## 环境变量说明

| 变量名 | 说明 | 必填 | 默认值 |
|--------|------|------|--------|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 | 是 | - |
| `DEEPSEEK_BASE_URL` | DeepSeek API 基础 URL | 否 | `https://api.deepseek.com` |
| `DEEPSEEK_MODEL` | DeepSeek 模型名称 | 否 | `deepseek-chat` |
| `DATABASE_URL` | PostgreSQL 连接字符串 | 是 | - |
| `NEXT_PUBLIC_APP_URL` | 应用 URL | 否 | `http://localhost:3000` |

## 开发命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 生产环境运行
npm start

# 代码检查
npm run lint

# 数据库相关
npx prisma generate        # 生成 Prisma Client
npx prisma migrate dev     # 开发环境迁移
npx prisma migrate deploy  # 生产环境迁移
npx prisma studio          # 打开数据库管理界面
```

## 部署到云服务器

### 使用 Docker Compose（推荐）

1. 将代码上传到服务器
2. 配置环境变量文件 `.env`
3. 运行 `docker-compose up -d`
4. 配置 Nginx 反向代理（可选）

### 手动部署

1. 安装 Node.js 和 PostgreSQL
2. 克隆代码并安装依赖
3. 配置环境变量
4. 运行数据库迁移
5. 使用 PM2 启动应用：

```bash
npm install -g pm2
pm2 start npm --name "sanshi-app" -- start
pm2 startup
pm2 save
```

## 常见问题

### 数据库连接失败

- 检查 PostgreSQL 是否运行
- 检查 `DATABASE_URL` 配置是否正确
- 确认数据库用户权限

### DeepSeek API 调用失败

- 检查 API Key 是否正确
- 确认 API 基础 URL 和模型名称
- 检查网络连接和防火墙设置

### Docker 容器启动失败

- 检查端口是否被占用（3000, 5432）
- 查看容器日志：`docker-compose logs`
- 确认环境变量配置正确

## 免责声明

本工具仅供传统文化研究、娱乐与决策参考，不构成法律、医疗、金融、投资、婚姻或人生重大决策建议。请结合现实信息独立判断。

## 贡献指南

欢迎提交 Issue 和 Pull Request。

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过 Issue 联系。

---

**⚠️ 重要提醒：本工具不能替代专业意见，涉及高风险问题时请务必咨询相关专业人士。**