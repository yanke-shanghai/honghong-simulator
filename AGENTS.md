# 哄哄模拟器 — AGENTS.md

## 项目概览

"哄哄模拟器"是一个 AI 语音驱动的对话模拟游戏。AI 扮演正在生气的女朋友，用户通过语音对话在"耐心值归零"前把 TA 哄好。

## 技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19 + TypeScript 5
- **UI**: shadcn/ui + Tailwind CSS 4
- **AI**: 平台内置 LLM (coze-coding-dev-sdk) + TTS + ASR
- **存储**: localStorage (游戏数据) + Supabase PostgreSQL (博客数据)

## 目录结构

```
src/
├── app/
│   ├── page.tsx              # 开局页（输入生气原因）
│   ├── chat/page.tsx         # 对话页（主游戏界面）
│   ├── result/page.tsx       # 结算页（评分+点评）
│   ├── history/page.tsx      # 历史记录页
│   ├── blog/
│   │   ├── page.tsx          # 博客列表页（恋爱攻略）
│   │   └── [slug]/page.tsx   # 文章详情页
│   ├── admin/
│   │   └── page.tsx          # 管理后台（文章管理）
│   ├── api/
│   │   ├── init/route.ts     # 初始化游戏（计算初始耐心值）
│   │   ├── chat/route.ts     # AI 对话（LLM 流式输出）
│   │   ├── hint/route.ts     # 哄人提示
│   │   ├── rank/route.ts     # 结算评分
│   │   ├── tts/route.ts      # 文字转语音
│   │   ├── asr/route.ts      # 语音转文字
│   │   ├── posts/route.ts    # 公开文章列表 API
│   │   ├── posts/[slug]/route.ts  # 文章详情 API
│   │   └── admin/
│   │       ├── auth.ts       # 管理后台认证
│   │       └── posts/        # 管理 API（CRUD）
│   ├── layout.tsx            # 根布局
│   └── globals.css           # 全局样式
├── components/
│   ├── ui/                   # shadcn/ui 组件
│   └── game/                 # 游戏组件
│       ├── avatar.tsx        # Q版头像（5种情绪表情）
│       ├── emotion-bar.tsx   # 情绪指示条
│       ├── mic-button.tsx    # 按住说话按钮
│       ├── chat-bubble.tsx   # 聊天气泡
│       └── hint-panel.tsx    # 提示面板
├── hooks/
│   ├── use-game.ts           # 游戏状态管理
│   └── use-audio-recorder.ts # 录音 Hook
├── lib/
│   ├── types.ts              # 类型定义
│   ├── constants.ts          # 常量配置
│   ├── storage.ts            # localStorage 工具
│   └── utils.ts              # 通用工具
└── storage/
    └── database/
        └── supabase-client.ts # Supabase 客户端配置
```

## 核心游戏机制

- **耐心值**: 0-100，初始值由 AI 根据生气原因严重程度动态计算
- **情绪 5 档**: 暴怒(0-20) → 生气(21-40) → 不满(41-60) → 缓和(61-80) → 开心(81-100)
- **胜利判定**: AI 回复中包含隐藏标记 `[MOOD_RESOLVED]`
- **Game Over**: 耐心值归零
- **哄人提示**: 每局限 3 次

## 构建与运行

```bash
pnpm install          # 安装依赖
pnpm run dev          # 开发环境
pnpm run build        # 生产构建
pnpm run start        # 生产启动
```

## 关键文件

- 游戏逻辑: `src/hooks/use-game.ts`
- AI 对话 prompt: `src/app/api/chat/route.ts`
- 头像素材: `public/avatar-*.jpeg` (5 张情绪表情)

## 博客模块

博客内容存储在 Supabase 数据库的 `posts` 表中，支持 CRUD 操作。

### 数据库表结构

```sql
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[],
  read_time INTEGER DEFAULT 3,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 管理后台

访问 `/admin` 进入管理后台，默认密码：`admin123`

支持功能：
- 添加/编辑/删除文章
- 设置发布状态
- 管理标签和阅读时间
