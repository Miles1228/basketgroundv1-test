# 篮球场分享平台 — 系统架构设计

> **项目**：`basketball_court_sharing`
> **作者**：Bob（Architect）
> **日期**：2025-07-17
> **版本**：v1.0

---

## Part A：系统设计

---

## 1. 实现方案

### 1.1 核心技术难点

| 难点 | 分析 |
|------|------|
| 高德地图集成 | 需在前端动态加载 AMap JS API 2.0，处理异步加载、标记聚合、地图事件等 |
| 地图标记与后端数据同步 | 用户拖拽/缩放地图时，需按可视区域（bounds）动态请求球场数据，避免一次加载全部 |
| 图片上传 | MVP 使用本地文件系统存储，需处理文件命名冲突、大小限制、格式校验 |
| JWT 认证流程 | Token 生成、刷新、前端拦截器处理 401，无需邮箱验证但需保证安全 |
| 响应式布局 | 移动端地图占满屏、详情页为抽屉/底部弹出；桌面端为左右分栏布局 |

### 1.2 框架与库选型

| 层 | 技术选型 | 版本 | 选型理由 |
|----|----------|------|----------|
| 前端构建 | Vite | ^5.x | 极速 HMR，零配置支持 React + TypeScript |
| UI 框架 | React | ^18.x | 生态成熟，组件化开发 |
| UI 组件库 | MUI (Material UI) | ^5.15.x | 丰富的移动端友好组件（Drawer、BottomSheet 等） |
| CSS 工具 | Tailwind CSS | ^3.4.x | 原子化 CSS，快速响应式开发 |
| 地图 | 高德地图 JS API 2.0 | 2.0 | 国内最成熟的地图服务，标记、信息窗、地理编码完备 |
| 后端运行时 | Node.js | >=20 LTS | 前后端统一语言，降低团队上下文切换成本 |
| 后端框架 | Express.js | ^4.18.x | 轻量、灵活、中间件生态丰富，MVP 阶段最优选择；NestJS 引入过多抽象层，不利于快速迭代 |
| ORM | Prisma | ^5.x | 类型安全、自动迁移、Seed 支持、SQLite → PostgreSQL 零摩擦迁移 |
| 数据库 | SQLite（MVP） | — | 零部署依赖，文件级数据库，Prisma 驱动切换 PostgreSQL 仅需改一行配置 |
| 认证 | jsonwebtoken + bcryptjs | — | JWT 无状态认证 + 密码哈希，行业标准 |
| 文件上传 | Multer | ^1.4.x | Express 生态标配，处理 multipart/form-data |
| 输入校验 | Zod | ^3.x | TypeScript 原生类型推断，前后端可复用校验规则 |

### 1.3 架构模式

```
┌──────────────────────────────────────────────────────┐
│                    客户端 (Browser)                    │
│  Vite + React 18 + MUI + Tailwind + AMap JS API 2.0  │
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │  Pages   │ │Components│ │ Contexts │ │  Hooks  │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬────┘ │
│       └─────────────┴───────────┴─────────────┘      │
│                         │                             │
│                    API Client                         │
│                  (Axios + JWT)                        │
└────────────────────────┬─────────────────────────────┘
                         │ HTTP REST
┌────────────────────────┴─────────────────────────────┐
│                    服务端 (Node.js)                    │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │  Routes  │→ │ Services │→ │  Prisma (ORM)    │   │
│  └──────────┘  └──────────┘  └────────┬─────────┘   │
│  ┌──────────┐                        │              │
│  │Middleware│                  ┌─────┴─────┐        │
│  │(auth,    │                  │  SQLite    │        │
│  │ upload,  │                  │ (MVP)      │        │
│  │ error)   │                  └───────────┘        │
│  └──────────┘                                       │
└─────────────────────────────────────────────────────┘
```

- **前端**：页面 → 组件树 → Hooks（数据获取/状态）→ API Client → 后端
- **后端**：Routes（路由层）→ Services（业务逻辑层）→ Prisma（数据访问层）
- **认证**：JWT 无状态令牌，前端存入 localStorage，每次请求通过 Authorization header 携带

---

## 2. 文件列表

```
basketball_court_sharing/
│
├── client/                              # 前端项目
│   ├── index.html                       # HTML 入口（含高德地图 script 标签）
│   ├── package.json                     # 前端依赖
│   ├── vite.config.ts                   # Vite 构建配置
│   ├── tailwind.config.ts               # Tailwind 主题配置
│   ├── postcss.config.js                # PostCSS 配置
│   ├── tsconfig.json                    # TypeScript 配置
│   ├── tsconfig.node.json               # Node 端 TS 配置（Vite）
│   │
│   └── src/
│       ├── main.tsx                     # React 入口
│       ├── App.tsx                      # 根组件（路由 + 布局）
│       ├── index.css                    # 全局样式 & Tailwind 指令
│       │
│       ├── types/
│       │   └── index.ts                 # 全局类型定义（User, Court, Review 等）
│       │
│       ├── utils/
│       │   ├── constants.ts             # 常量（API_BASE_URL, AMAP_KEY, 设施列表等）
│       │   └── format.ts               # 工具函数（日期格式化、评分显示等）
│       │
│       ├── api/
│       │   ├── client.ts               # Axios 实例（baseURL + JWT 拦截器）
│       │   ├── auth.ts                 # 认证 API（register, login, getMe）
│       │   ├── courts.ts               # 球场 API（list, detail, create）
│       │   ├── reviews.ts              # 评论 API（list, create）
│       │   └── upload.ts               # 上传 API（图片上传）
│       │
│       ├── contexts/
│       │   └── AuthContext.tsx          # 认证上下文（user state, login, logout, register）
│       │
│       ├── hooks/
│       │   ├── useAuth.ts              # 认证 Hook（便捷访问 AuthContext）
│       │   └── useCourts.ts            # 球场数据 Hook（按 bounds 请求）
│       │
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Header.tsx          # 顶部导航栏（Logo + 用户菜单）
│       │   │   └── Layout.tsx          # 全局布局容器
│       │   ├── map/
│       │   │   ├── MapContainer.tsx    # 高德地图容器（加载 + 初始化）
│       │   │   └── CourtMarker.tsx     # 球场标记（含信息窗）
│       │   ├── court/
│       │   │   ├── CourtCard.tsx       # 球场卡片（列表展示）
│       │   │   ├── CourtDetail.tsx     # 球场详情面板
│       │   │   ├── CourtForm.tsx       # 新增球场表单（地图选点 + 设施）
│       │   │   └── CourtFilter.tsx     # 筛选组件（灯光、地板、免费等）
│       │   ├── review/
│       │   │   ├── ReviewList.tsx      # 评论列表
│       │   │   └── ReviewForm.tsx      # 评论表单（评分 + 文字）
│       │   ├── auth/
│       │   │   ├── LoginForm.tsx       # 登录表单
│       │   │   └── RegisterForm.tsx    # 注册表单
│       │   └── common/
│       │       ├── Loading.tsx         # 加载状态组件
│       │       ├── ErrorAlert.tsx      # 错误提示组件
│       │       ├── ImageUpload.tsx     # 图片上传组件（拖拽 + 预览）
│       │       └── StarRating.tsx      # 星级评分组件
│       │
│       └── pages/
│           ├── HomePage.tsx            # 首页（地图 + 球场列表）
│           ├── LoginPage.tsx           # 登录页
│           ├── RegisterPage.tsx        # 注册页
│           ├── CourtDetailPage.tsx     # 球场详情页
│           ├── AddCourtPage.tsx        # 新增球场页
│           └── ProfilePage.tsx         # 个人主页（收藏 + 贡献）
│
├── server/                              # 后端项目
│   ├── package.json                     # 后端依赖
│   ├── tsconfig.json                    # TypeScript 配置
│   ├── .env                             # 环境变量（DATABASE_URL, JWT_SECRET 等）
│   │
│   ├── prisma/
│   │   ├── schema.prisma               # 数据模型定义
│   │   └── seed.ts                     # 种子数据（预置球场）
│   │
│   └── src/
│       ├── index.ts                     # 服务入口（启动 Express）
│       ├── app.ts                       # Express 应用配置（中间件 + 路由注册）
│       │
│       ├── config/
│       │   └── index.ts                # 环境变量读取 + 校验
│       │
│       ├── types/
│       │   └── index.ts                # 后端类型（请求扩展、响应格式等）
│       │
│       ├── middleware/
│       │   ├── auth.ts                 # JWT 认证中间件（必需 + 可选）
│       │   ├── errorHandler.ts         # 全局错误处理中间件
│       │   └── upload.ts              # Multer 文件上传配置
│       │
│       ├── routes/
│       │   ├── auth.ts                 # /api/auth/* 路由
│       │   ├── courts.ts              # /api/courts/* 路由
│       │   ├── reviews.ts             # /api/courts/:courtId/reviews 路由
│       │   ├── upload.ts              # /api/upload 路由
│       │   └── favorites.ts           # /api/favorites/* 路由
│       │
│       └── services/
│           ├── authService.ts          # 认证业务逻辑
│           ├── courtService.ts         # 球场业务逻辑
│           ├── reviewService.ts        # 评论业务逻辑
│           └── uploadService.ts        # 文件上传业务逻辑
│
└── uploads/                             # 图片上传目录（运行时创建）
```

---

## 3. 数据结构与接口

### 3.1 数据库表结构（Prisma Schema）

```prisma
model User {
  id        Int       @id @default(autoincrement())
  email     String    @unique
  password  String                          // bcrypt 哈希
  nickname  String
  avatarUrl String?   @map("avatar_url")
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")

  courts    Court[]
  reviews   Review[]
  favorites Favorite[]

  @@map("users")
}

model Court {
  id          Int       @id @default(autoincrement())
  name        String
  address     String
  latitude   Float
  longitude  Float
  description String?
  facilities  String                       // JSON 数组字符串，如 '["灯光","免费","塑胶地板"]'
  imageUrl    String?   @map("image_url")  // 封面图
  createdBy   Int       @map("created_by")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  creator     User      @relation(fields: [createdBy], references: [id])
  images      CourtImage[]
  reviews     Review[]
  favorites   Favorite[]

  @@map("courts")
}

model CourtImage {
  id        Int      @id @default(autoincrement())
  courtId    Int      @map("court_id")
  url       String
  uploadedBy Int     @map("uploaded_by")
  createdAt  DateTime @default(now()) @map("created_at")

  court     Court    @relation(fields: [courtId], references: [id], onDelete: Cascade)
  uploader  User     @relation(fields: [uploadedBy], references: [id])

  @@map("court_images")
}

model Review {
  id        Int      @id @default(autoincrement())
  courtId    Int      @map("court_id")
  userId    Int      @map("user_id")
  rating    Int                                   // 1-5 整数
  content   String
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  court     Court    @relation(fields: [courtId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id])

  @@map("reviews")
}

model Favorite {
  id        Int      @id @default(autoincrement())
  userId    Int      @map("user_id")
  courtId    Int      @map("court_id")
  createdAt  DateTime @default(now()) @map("created_at")

  user      User     @relation(fields: [userId], references: [id])
  court     Court    @relation(fields: [courtId], references: [id], onDelete: Cascade)

  @@unique([userId, courtId])
  @@map("favorites")
}
```

### 3.2 API 接口列表

**基础 URL**：`http://localhost:3001/api`

**统一响应格式**：

```json
{
  "code": 0,
  "data": { ... },
  "message": "success"
}
```

**错误码定义**：

| code | 含义 |
|------|------|
| 0 | 成功 |
| 401 | 未认证（Token 缺失或无效） |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |
| 1001 | 参数校验失败 |
| 1002 | 邮箱已被注册 |
| 1003 | 邮箱或密码错误 |

#### 认证模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册 | 否 |
| POST | `/api/auth/login` | 用户登录 | 否 |
| GET | `/api/auth/me` | 获取当前用户信息 | 是 |

**POST /api/auth/register**

```json
// Request
{
  "email": "user@example.com",
  "password": "123456",
  "nickname": "张三"
}

// Response 201
{
  "code": 0,
  "data": {
    "user": { "id": 1, "email": "user@example.com", "nickname": "张三" },
    "token": "eyJhbGciOi..."
  },
  "message": "注册成功"
}
```

**POST /api/auth/login**

```json
// Request
{
  "email": "user@example.com",
  "password": "123456"
}

// Response 200
{
  "code": 0,
  "data": {
    "user": { "id": 1, "email": "user@example.com", "nickname": "张三" },
    "token": "eyJhbGciOi..."
  },
  "message": "登录成功"
}
```

#### 球场模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/courts` | 获取球场列表（支持 bounds 筛选） | 否 |
| GET | `/api/courts/:id` | 获取球场详情（含图片、评论统计） | 否 |
| POST | `/api/courts` | 新增球场 | 是 |

**GET /api/courts**

```json
// Query: ?sw_lat=39.90&sw_lng=116.39&ne_lat=39.93&ne_lng=116.42
// Response 200
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "name": "朝阳公园篮球场",
      "address": "北京市朝阳区朝阳公园南路1号",
      "latitude": 39.915,
      "longitude": 116.404,
      "facilities": ["灯光", "免费", "塑胶地板"],
      "imageUrl": "/uploads/court-1.jpg",
      "avgRating": 4.2,
      "reviewCount": 15
    }
  ],
  "message": "success"
}
```

**GET /api/courts/:id**

```json
// Response 200
{
  "code": 0,
  "data": {
    "id": 1,
    "name": "朝阳公园篮球场",
    "address": "北京市朝阳区朝阳公园南路1号",
    "latitude": 39.915,
    "longitude": 116.404,
    "description": "朝阳公园内的免费公共篮球场...",
    "facilities": ["灯光", "免费", "塑胶地板"],
    "imageUrl": "/uploads/court-1.jpg",
    "avgRating": 4.2,
    "reviewCount": 15,
    "images": [
      { "id": 1, "url": "/uploads/court-1-1.jpg" }
    ],
    "creator": { "id": 1, "nickname": "张三" }
  },
  "message": "success"
}
```

**POST /api/courts**

```json
// Request (multipart/form-data)
// fields: name, address, latitude, longitude, description, facilities (JSON array string)
// files: images[] (最多5张)

// Response 201
{
  "code": 0,
  "data": {
    "id": 2,
    "name": "新增球场",
    "address": "...",
    "latitude": 39.920,
    "longitude": 116.410,
    "facilities": ["免费", "水泥地"],
    "images": [
      { "id": 2, "url": "/uploads/court-2-1.jpg" }
    ]
  },
  "message": "球场创建成功"
}
```

#### 评论模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/courts/:courtId/reviews` | 获取球场评论列表 | 否 |
| POST | `/api/courts/:courtId/reviews` | 发表评论 | 是 |

#### 收藏模块（P2）

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/favorites` | 我的收藏列表 | 是 |
| POST | `/api/favorites` | 收藏球场 | 是 |
| DELETE | `/api/favorites/:id` | 取消收藏 | 是 |

#### 文件上传

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/upload` | 上传单张图片 | 是 |

### 3.3 类图（核心实体关系）

```mermaid
classDiagram
    class User {
        +Int id
        +String email
        +String password
        +String nickname
        +String? avatarUrl
        +DateTime createdAt
        +DateTime updatedAt
    }

    class Court {
        +Int id
        +String name
        +String address
        +Float latitude
        +Float longitude
        +String? description
        +String facilities
        +String? imageUrl
        +Int createdBy
        +DateTime createdAt
        +DateTime updatedAt
    }

    class CourtImage {
        +Int id
        +Int courtId
        +String url
        +Int uploadedBy
        +DateTime createdAt
    }

    class Review {
        +Int id
        +Int courtId
        +Int userId
        +Int rating
        +String content
        +DateTime createdAt
        +DateTime updatedAt
    }

    class Favorite {
        +Int id
        +Int userId
        +Int courtId
        +DateTime createdAt
    }

    User "1" -- "many" Court : creates
    User "1" -- "many" Review : writes
    User "1" -- "many" Favorite : bookmarks
    User "1" -- "many" CourtImage : uploads
    Court "1" -- "many" CourtImage : has
    Court "1" -- "many" Review : receives
    Court "1" -- "many" Favorite : favorited_by
```

---

## 4. 程序调用流程

### 4.1 加载地图上的球场标记

```mermaid
sequenceDiagram
    participant User
    participant MapContainer as MapContainer.tsx
    participant AMap as AMap JS API
    participant useCourts as useCourts.ts
    participant API as /api/courts
    participant DB as SQLite

    User->>MapContainer: 打开首页
    MapContainer->>AMap: 加载 AMap JS API 2.0
    AMap-->>MapContainer: 地图实例就绪
    MapContainer->>MapContainer: 初始化地图（默认中心：北京）
    AMap-->>MapContainer: 地图渲染完成

    MapContainer->>useCourts: fetchCourtsByBounds(bounds)
    useCourts->>API: GET /api/courts?sw_lat=...&sw_lng=...&ne_lat=...&ne_lng=...
    API->>DB: SELECT * FROM courts WHERE lat/lng IN bounds
    DB-->>API: 球场列表
    API-->>useCourts: { code: 0, data: [...] }

    useCourts-->>MapContainer: 球场数据
    MapContainer->>AMap: 为每个球场创建 Marker
    AMap-->>User: 地图上显示球场标记

    User->>MapContainer: 拖拽/缩放地图
    MapContainer->>useCourts: 防抖后重新 fetchCourtsByBounds(newBounds)
    useCourts->>API: GET /api/courts (新 bounds)
    API-->>useCourts: 更新后的球场列表
    useCourts-->>MapContainer: 新数据，移除旧标记，添加新标记
```

### 4.2 用户注册与登录

```mermaid
sequenceDiagram
    participant User
    participant RegisterForm as RegisterForm.tsx
    participant AuthContext as AuthContext.tsx
    participant API as /api/auth
    participant Server as Express
    participant DB as SQLite

    Note over User,DB: === 注册流程 ===

    User->>RegisterForm: 填写邮箱、密码、昵称 → 提交
    RegisterForm->>AuthContext: register(email, password, nickname)
    AuthContext->>API: POST /api/auth/register
    API->>Server: authRoute
    Server->>Server: Zod 校验输入
    Server->>DB: SELECT * FROM users WHERE email = ?
    DB-->>Server: 无结果（邮箱未注册）
    Server->>Server: bcrypt.hash(password)
    Server->>DB: INSERT INTO users (...)
    DB-->>Server: 新用户记录
    Server->>Server: jwt.sign({ userId, email })
    Server-->>API: { code: 0, data: { user, token } }
    API-->>AuthContext: 注册成功
    AuthContext->>AuthContext: localStorage.setItem('token', token)
    AuthContext->>AuthContext: setUser(user)
    AuthContext-->>RegisterForm: 状态更新
    RegisterForm-->>User: 跳转首页（已登录状态）

    Note over User,DB: === 登录流程 ===

    User->>RegisterForm: 填写邮箱、密码 → 提交
    RegisterForm->>AuthContext: login(email, password)
    AuthContext->>API: POST /api/auth/login
    API->>Server: authRoute
    Server->>DB: SELECT * FROM users WHERE email = ?
    DB-->>Server: 用户记录
    Server->>Server: bcrypt.compare(password, hash)
    Server-->>API: { code: 0, data: { user, token } }
    API-->>AuthContext: 登录成功
    AuthContext-->>User: 跳转首页
```

### 4.3 新增球场（含图片上传）

```mermaid
sequenceDiagram
    participant User
    participant CourtForm as CourtForm.tsx
    participant ImageUpload as ImageUpload.tsx
    participant API_Upload as /api/upload
    participant API_Court as /api/courts
    participant Server as Express
    participant FS as 文件系统
    participant DB as SQLite

    User->>CourtForm: 打开"新增球场"页面
    User->>CourtForm: 在地图上选点（经度、纬度）
    CourtForm->>CourtForm: 反向地理编码 → 获取地址

    User->>CourtForm: 填写名称、描述、选择设施标签

    User->>ImageUpload: 选择/拖拽照片（最多5张）
    ImageUpload->>API_Upload: POST /api/upload (multipart/form-data)
    API_Upload->>Server: uploadRoute
    Server->>Server: Multer 接收文件 → 校验类型/大小
    Server->>FS: 保存到 /uploads/ 目录
    FS-->>Server: 文件路径
    Server-->>API_Upload: { code: 0, data: { url: "/uploads/xxx.jpg" } }
    API_Upload-->>ImageUpload: 上传成功，返回 URL
    ImageUpload-->>CourtForm: 图片 URL 列表

    User->>CourtForm: 点击"提交"
    CourtForm->>API_Court: POST /api/courts (JSON body)
    Note over API_Court: { name, address, lat, lng, description, facilities, imageUrls }
    API_Court->>Server: authMiddleware 校验 JWT
    Server->>Server: Zod 校验
    Server->>DB: INSERT INTO courts + court_images
    DB-->>Server: 新球场 + 图片记录
    Server-->>API_Court: { code: 0, data: { id, ... } }
    API_Court-->>CourtForm: 创建成功
    CourtForm-->>User: 跳转到新球场详情页
```

---

## 5. 待明确事项

| # | 事项 | 假设/默认决策 |
|---|------|---------------|
| 1 | 高德地图 API Key | 使用占位符，部署前替换为实际 Key |
| 2 | 邮箱验证 | MVP 不做邮箱验证，注册即激活 |
| 3 | Token 过期时间 | 默认 7 天，不做 refresh token |
| 4 | 图片存储路径 | `server/uploads/`，需配置 Express 静态文件服务 |
| 5 | 地图默认中心 | 北京（116.404, 39.915），可通过浏览器定位覆盖 |
| 6 | 种子数据数量 | 预置 10 个北京地区篮球场 |
| 7 | 评论是否可编辑/删除 | MVP 不支持，仅新增 |
| 8 | 设施标签是否可自定义 | MVP 使用固定标签列表（灯光、免费、塑胶地板、水泥地、室内、有篮网） |

---

## Part B：任务分解

---

## 6. 所需依赖包

### 前端（client）

```
- react@^18.2.0                    # UI 框架
- react-dom@^18.2.0                # React DOM 渲染
- react-router-dom@^6.22.0         # 前端路由
- @mui/material@^5.15.0            # MUI 组件库
- @mui/icons-material@^5.15.0      # MUI 图标
- @emotion/react@^11.11.0          # MUI 依赖（CSS-in-JS）
- @emotion/styled@^11.11.0         # MUI 依赖
- @amap/amap-jsapi-loader@^1.0.1   # 高德地图 JS API 动态加载器
- axios@^1.6.0                     # HTTP 客户端
- dayjs@^1.11.0                    # 日期处理
```

### 前端开发依赖

```
- @vitejs/plugin-react@^4.2.0      # Vite React 插件
- vite@^5.1.0                      # 构建工具
- tailwindcss@^3.4.0               # Tailwind CSS
- postcss@^8.4.0                   # PostCSS
- autoprefixer@^10.4.0             # CSS 自动前缀
- typescript@^5.3.0                # TypeScript 编译器
- @types/react@^18.2.0             # React 类型
- @types/react-dom@^18.2.0         # ReactDOM 类型
```

### 后端（server）

```
- express@^4.18.0                  # Web 框架
- @prisma/client@^5.10.0           # Prisma ORM 客户端
- prisma@^5.10.0                   # Prisma CLI（devDependency）
- jsonwebtoken@^9.0.0              # JWT 生成与验证
- bcryptjs@^2.4.3                  # 密码哈希
- multer@^1.4.5-lts.1              # 文件上传处理
- zod@^3.22.0                      # 输入校验
- cors@^2.8.5                      # 跨域支持
- dotenv@^16.4.0                   # 环境变量加载
- uuid@^9.0.0                      # 文件名唯一标识生成
```

### 后端开发依赖

```
- typescript@^5.3.0                # TypeScript 编译器
- ts-node@^10.9.0                  # TypeScript 执行
- tsx@^4.7.0                       # TypeScript 开发运行（更快）
- @types/express@^4.17.0           # Express 类型
- @types/jsonwebtoken@^9.0.0       # JWT 类型
- @types/bcryptjs@^2.4.0           # bcrypt 类型
- @types/multer@^1.4.0             # Multer 类型
- @types/cors@^2.8.0               # CORS 类型
- @types/uuid@^9.0.0               # UUID 类型
- nodemon@^3.0.0                   # 开发热重载
```

---

## 7. 任务列表（按依赖顺序）

### T01：项目基础设施搭建

| 属性 | 值 |
|------|-----|
| **Task ID** | T01 |
| **优先级** | P0 |
| **依赖** | 无 |

**描述**：搭建前后端项目骨架，包括所有配置文件、入口文件、依赖声明、目录结构。

**源文件**：

| 文件 | 说明 |
|------|------|
| `client/package.json` | 前端依赖声明 + npm scripts |
| `client/vite.config.ts` | Vite 配置（含代理到后端） |
| `client/tailwind.config.ts` | Tailwind 主题配置 |
| `client/postcss.config.js` | PostCSS 配置 |
| `client/tsconfig.json` | 前端 TS 配置 |
| `client/tsconfig.node.json` | Vite Node 端 TS 配置 |
| `client/index.html` | HTML 入口（含高德地图 script） |
| `client/src/main.tsx` | React 入口 |
| `client/src/App.tsx` | 根组件（骨架，含路由占位） |
| `client/src/index.css` | 全局样式 + Tailwind 指令 |
| `client/src/types/index.ts` | 全局类型定义（User, Court, Review 等） |
| `client/src/utils/constants.ts` | 常量定义 |
| `server/package.json` | 后端依赖声明 + npm scripts |
| `server/tsconfig.json` | 后端 TS 配置 |
| `server/.env` | 环境变量模板 |
| `server/src/index.ts` | Express 服务入口 |
| `server/src/app.ts` | Express 应用骨架（中间件 + 路由注册占位） |
| `server/src/config/index.ts` | 环境变量读取与校验 |
| `server/prisma/schema.prisma` | 数据模型定义 |
| `server/src/types/index.ts` | 后端类型定义 |

---

### T02：后端核心 API 实现

| 属性 | 值 |
|------|-----|
| **Task ID** | T02 |
| **优先级** | P0 |
| **依赖** | T01 |

**描述**：实现后端所有核心功能：认证、球场 CRUD、评论、文件上传、种子数据。包含数据库迁移和种子数据填充。

**源文件**：

| 文件 | 说明 |
|------|------|
| `server/prisma/seed.ts` | 种子数据（10 个北京篮球场） |
| `server/src/middleware/auth.ts` | JWT 认证中间件（`requireAuth` + `optionalAuth`） |
| `server/src/middleware/errorHandler.ts` | 全局错误处理中间件 |
| `server/src/middleware/upload.ts` | Multer 文件上传配置 |
| `server/src/routes/auth.ts` | 认证路由（register, login, me） |
| `server/src/routes/courts.ts` | 球场路由（list, detail, create） |
| `server/src/routes/reviews.ts` | 评论路由（list, create） |
| `server/src/routes/upload.ts` | 上传路由 |
| `server/src/routes/favorites.ts` | 收藏路由（骨架，P2 完善） |
| `server/src/services/authService.ts` | 认证业务逻辑 |
| `server/src/services/courtService.ts` | 球场业务逻辑 |
| `server/src/services/reviewService.ts` | 评论业务逻辑 |
| `server/src/services/uploadService.ts` | 文件上传业务逻辑 |
| `server/src/app.ts` | **更新**：注册所有路由 + 静态文件服务 |

---

### T03：前端地图与认证模块

| 属性 | 值 |
|------|-----|
| **Task ID** | T03 |
| **优先级** | P0 |
| **依赖** | T02（需后端 API 可用） |

**描述**：实现前端地图组件（高德地图集成 + 球场标记渲染）、用户认证流程（注册/登录页面 + AuthContext）、API 客户端封装、首页布局。完成后用户可在地图上看到球场并能注册登录。

**源文件**：

| 文件 | 说明 |
|------|------|
| `client/src/api/client.ts` | Axios 实例 + JWT 拦截器 |
| `client/src/api/auth.ts` | 认证 API 调用 |
| `client/src/api/courts.ts` | 球场 API 调用 |
| `client/src/contexts/AuthContext.tsx` | 认证上下文（user state, login, logout, register） |
| `client/src/hooks/useAuth.ts` | 认证 Hook |
| `client/src/hooks/useCourts.ts` | 球场数据 Hook（按 bounds 获取） |
| `client/src/components/layout/Header.tsx` | 顶部导航栏（响应式） |
| `client/src/components/layout/Layout.tsx` | 布局容器 |
| `client/src/components/map/MapContainer.tsx` | 高德地图容器（加载、初始化、事件） |
| `client/src/components/map/CourtMarker.tsx` | 球场标记（含信息窗） |
| `client/src/components/auth/LoginForm.tsx` | 登录表单 |
| `client/src/components/auth/RegisterForm.tsx` | 注册表单 |
| `client/src/components/common/Loading.tsx` | 加载状态 |
| `client/src/components/common/ErrorAlert.tsx` | 错误提示 |
| `client/src/pages/HomePage.tsx` | 首页：地图 + 球场标记 |
| `client/src/pages/LoginPage.tsx` | 登录页 |
| `client/src/pages/RegisterPage.tsx` | 注册页 |
| `client/src/App.tsx` | **更新**：添加路由配置 |

---

### T04：球场详情与互动功能

| 属性 | 值 |
|------|-----|
| **Task ID** | T04 |
| **优先级** | P1 |
| **依赖** | T03 |

**描述**：实现球场详情页（图片、设施、评分、评论）、新增球场功能（地图选点 + 图片上传 + 设施标签）、评论评分功能。完善通用组件。

**源文件**：

| 文件 | 说明 |
|------|------|
| `client/src/api/reviews.ts` | 评论 API 调用 |
| `client/src/api/upload.ts` | 上传 API 调用 |
| `client/src/components/court/CourtDetail.tsx` | 球场详情面板（信息 + 图片轮播） |
| `client/src/components/court/CourtCard.tsx` | 球场卡片（列表展示） |
| `client/src/components/court/CourtForm.tsx` | 新增球场表单（地图选点 + 设施标签） |
| `client/src/components/review/ReviewList.tsx` | 评论列表 |
| `client/src/components/review/ReviewForm.tsx` | 评论表单（评分 + 文字） |
| `client/src/components/common/ImageUpload.tsx` | 图片上传组件（拖拽 + 预览 + 多图） |
| `client/src/components/common/StarRating.tsx` | 星级评分组件 |
| `client/src/pages/CourtDetailPage.tsx` | 球场详情页 |
| `client/src/pages/AddCourtPage.tsx` | 新增球场页 |
| `client/src/App.tsx` | **更新**：添加新路由 |

---

### T05：路由集成、筛选收藏与响应式完善

| 属性 | 值 |
|------|-----|
| **Task ID** | T05 |
| **优先级** | P0-P2 |
| **依赖** | T04 |

**描述**：集成所有路由、实现球场筛选功能、收藏功能、个人主页骨架、响应式布局完善（移动端/桌面端差异化体验）、最终调试与整体优化。

**源文件**：

| 文件 | 说明 |
|------|------|
| `client/src/utils/format.ts` | 工具函数（日期格式化等） |
| `client/src/components/court/CourtFilter.tsx` | 球场筛选组件（灯光、地板、免费等） |
| `client/src/pages/ProfilePage.tsx` | 个人主页（收藏列表 + 贡献列表） |
| `client/src/components/layout/Layout.tsx` | **更新**：响应式布局完善（移动端底部导航） |
| `client/src/components/layout/Header.tsx` | **更新**：移动端汉堡菜单 |
| `client/src/pages/HomePage.tsx` | **更新**：集成筛选 + 响应式 |
| `client/src/api/client.ts` | **更新**：完善错误处理 |
| `client/src/App.tsx` | **更新**：完整路由 + 路由守卫 |

---

## 8. 共享知识

### 命名规范

| 类别 | 规范 | 示例 |
|------|------|------|
| React 组件 | PascalCase | `MapContainer.tsx`, `LoginForm.tsx` |
| 非组件文件 | camelCase | `authService.ts`, `useCourts.ts` |
| 后端文件 | camelCase | `courtService.ts`, `errorHandler.ts` |
| 数据库字段 | snake_case | `created_at`, `avatar_url` |
| Prisma 模型 | PascalCase | `User`, `CourtImage` |
| API 路径 | kebab-case（资源名复数） | `/api/court-images` |
| CSS 类名 | Tailwind 原子类为主 | 自定义类用 kebab-case |
| 常量 | UPPER_SNAKE_CASE | `API_BASE_URL`, `MAX_IMAGE_SIZE` |
| 类型/接口 | PascalCase | `Court`, `Review`, `ApiResponse<T>` |

### API 统一约定

- **响应格式**：所有 API 返回 `{ code: number, data: T | null, message: string }`
- **认证**：JWT 通过 `Authorization: Bearer <token>` 头部传递
- **分页**：MVP 不分页（数据量小），后续通过 `?page=1&pageSize=20` 扩展
- **CORS**：开发环境允许 `http://localhost:5173`
- **静态文件**：Express 通过 `express.static('uploads')` 暴露 `/uploads` 路径

### 高德地图集成约定

- **加载方式**：使用 `@amap/amap-jsapi-loader` 动态加载，key 来自环境变量
- **坐标系统**：GCJ-02（高德/国测局坐标系）
- **默认中心**：北京（116.404, 39.915），缩放级别 12
- **Bounds 查询**：每次地图移动/缩放结束后，防抖 300ms 后请求当前可视区域内的球场
- **标记点击**：点击 Marker 显示信息窗（球场名 + 评分），点击信息窗跳转详情页

### 通用约定

- **日期格式**：所有 API 返回 ISO 8601 UTC，前端用 `dayjs` 格式化显示
- **图片限制**：单张最大 5MB，支持 jpg/png/webp，最多同时上传 5 张
- **评分范围**：1-5 整数
- **设施标签**（固定列表）：`灯光`、`免费`、`塑胶地板`、`水泥地`、`室内`、`有篮网`
- **密码规则**：最少 6 位
- **nickname 规则**：1-20 个字符

### 端口约定

| 服务 | 端口 |
|------|------|
| 前端开发服务器 | 5173 |
| 后端 API 服务器 | 3001 |

---

## 9. 任务依赖图

```mermaid
graph TD
    T01[T01: 项目基础设施搭建<br/>P0]
    T02[T02: 后端核心 API 实现<br/>P0]
    T03[T03: 前端地图与认证模块<br/>P0]
    T04[T04: 球场详情与互动功能<br/>P1]
    T05[T05: 路由集成与筛选收藏<br/>P0-P2]

    T01 --> T02
    T01 --> T03
    T02 --> T03
    T03 --> T04
    T04 --> T05
```

---

## 附录：种子数据（10 个北京篮球场）

| # | 名称 | 地址 | 坐标 | 设施 |
|---|------|------|------|------|
| 1 | 东单体育中心篮球场 | 东城区东单北大街1号 | 39.915, 116.420 | 灯光、塑胶地板 |
| 2 | 五棵松篮球公园 | 海淀区复兴路69号 | 39.908, 116.274 | 灯光、塑胶地板、室内 |
| 3 | 奥体中心篮球场 | 朝阳区安定路1号 | 39.987, 116.396 | 灯光、塑胶地板、免费 |
| 4 | 方庄体育公园篮球场 | 丰台区方庄路 | 39.865, 116.423 | 免费、水泥地 |
| 5 | 朝阳公园篮球场 | 朝阳区朝阳公园南路1号 | 39.945, 116.476 | 免费、塑胶地板、灯光 |
| 6 | 北京工业大学篮球场 | 朝阳区平乐园100号 | 39.874, 116.486 | 塑胶地板、灯光、有篮网 |
| 7 | 紫竹院公园篮球场 | 海淀区中关村南大街35号 | 39.941, 116.323 | 免费、水泥地 |
| 8 | 地坛公园篮球场 | 东城区安定门外大街 | 39.952, 116.414 | 免费、水泥地、灯光 |
| 9 | 首都体育学院篮球场 | 海淀区北三环西路11号 | 39.964, 116.346 | 塑胶地板、室内 |
| 10 | 回龙观体育公园篮球场 | 昌平区回龙观西大街 | 40.070, 116.330 | 免费、塑胶地板、灯光、有篮网 |

> 种子数据通过 `server/prisma/seed.ts` 在 `prisma migrate dev` 或 `prisma db seed` 时自动填充。
