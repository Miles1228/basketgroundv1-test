# 篮球场分享平台 — 交付总览

## 项目信息
- **项目名**：basketball_court_sharing
- **定位**：基于高德地图、由用户共同维护的公共篮球场发现与分享平台
- **交付日期**：2026-07-16

## 技术栈
| 层 | 选型 |
|----|------|
| 前端 | Vite + React 18 + MUI + Tailwind CSS + 高德 JS API 2.0 |
| 后端 | Express.js + Prisma + SQLite |
| 认证 | JWT (7天) + bcrypt |
| 校验 | Zod |
| 上传 | Multer + 本地文件系统 |

## 功能清单
- 🗺️ 高德地图展示，拖拽/缩放，防抖加载球场标记
- 📍 球场标记点 + 信息窗（球场名、评分）
- 🔐 邮箱注册/登录，JWT 认证
- 📋 球场详情页（照片、设施标签、评分、地址）
- ➕ 新增球场（地图选点 + 图片上传 + 设施标签）
- ⭐ 评论评分（1-5 星 + 文字）
- ❤️ 收藏/取消收藏
- 📱 响应式布局（移动端 + 桌面端）
- 🌱 预置 10 个北京篮球场种子数据

## 文件统计
- 前端：38 文件（6 页面 + 16 组件 + 5 API + hooks/contexts/types/utils）
- 后端：22 文件（5 路由 + 4 服务 + 3 中间件 + Prisma）
- 设计文档：3 文件（系统设计 + 类图 + 时序图）
- **总计**：63 文件

## 启动方式
```bash
# 后端
cd server && npm install && npx prisma migrate dev --name init && npm run db:seed && npm run dev

# 前端
cd client && npm install && npm run dev
```

## ⚠️ 使用前必做
替换 `client/src/utils/constants.ts` 中的 `YOUR_AMAP_KEY` 为真实高德地图 Key
