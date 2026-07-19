# Next.js 语言 — 完整学习笔记

> 用哄哄模拟器项目，带你理解 Next.js 的奥秘
> 适合五年级小学生的全栈开发指南

---

## 第一部分：Next.js 是什么？

### 1.1 通俗解释

**Next.js 就像一个"超级乐高积木盒"**

想象你要建一个房子：
- **传统方式**：你要自己烧砖、做水泥、盖屋顶（很麻烦）
- **Next.js 方式**：给你预制好的房间模块，拼起来就是房子（超简单）

```
传统网站开发          Next.js 开发
┌─────────────┐    ┌─────────────┐
│  前端代码    │    │  页面组件    │ ← 自动组合
│  后端代码    │    │  API 接口    │ ← 自动生成
│  路由配置    │    │  路由系统    │ ← 自动创建
│  打包工具    │    │  构建系统    │ ← 自动优化
└─────────────┘    └─────────────┘
   需要自己组装         开箱即用
```

### 1.2 Next.js 的核心特点

| 特点 | 通俗解释 | 举例 |
|------|---------|------|
| **全栈一体** | 前端后端写在一起 | 不用分开部署 |
| **文件即路由** | 文件名就是网址 | `page.tsx` → `/page` |
| **自动优化** | 自动让网站变快 | 图片懒加载、代码分割 |
| **React 基础** | 基于 React 框架 | 组件化开发 |
| **TypeScript** | 带类型的 JavaScript | 减少错误 |

### 1.3 为什么 AI 产品适合用 Next.js？

| 优势 | 说明 | 哄哄模拟器例子 |
|------|------|---------------|
| **快速开发** | 文件即路由，不用配置 | 新建 `chat/page.tsx` 就有 `/chat` 页面 |
| **API 方便** | 后端接口写在同一个项目 | `/api/chat` 处理 AI 对话 |
| **部署简单** | 一个命令部署全部 | 不用分开部署前后端 |
| **生态丰富** | 大量现成组件 | shadcn/ui 组件库 |
| **性能好** | 自动优化加载速度 | 首屏快速渲染 |

---

## 第二部分：项目目录结构详解

### 2.1 整体结构

```
哄哄模拟器/
├── src/                    # 源代码目录（所有代码都在这里）
│   ├── app/                #  页面和 API（最重要！）
│   ├── components/         # 🧩 可复用组件
│   ├── hooks/              # 🪝 自定义功能
│   ├── lib/                # 📚 工具函数
│   └── storage/            # 💾 数据库相关
│
── public/                 # 🖼️ 静态文件（图片、字体）
── docs/                   # 📖 文档笔记
├── package.json            # 📋 项目配置
├── tsconfig.json           # ⚙️ TypeScript 配置
└── .coze                   #  部署配置
```

### 2.2 `src/app/` 目录（核心！）

这是 Next.js 最重要的目录，**文件名就是网址**！

```
src/app/
├── page.tsx              # 首页 → https://域名/
├── layout.tsx            # 整体布局（所有页面共用）
├── globals.css           # 全局样式
│
├── chat/
│   └── page.tsx          # 对话页 → https://域名/chat
│
── result/
│   └── page.tsx          # 结算页 → https://域名/result
│
├── history/
│   └── page.tsx          # 历史页 → https://域名/history
│
├── blog/
│   ├── page.tsx          # 博客列表 → https://域名/blog
│   └── [slug]/
│       └── page.tsx      # 文章详情 → https://域名/blog/xxx
│
├── admin/
│   └── page.tsx          # 管理后台 → https://域名/admin
│
└── api/                  # 🔌 后端接口
    ├── chat/
    │   └── route.ts      # AI 对话 API → POST /api/chat
    ├── init/
    │   └── route.ts      # 初始化 API → POST /api/init
    ├── tts/
    │   └── route.ts      # 语音合成 API → POST /api/tts
    └── posts/
        ├── route.ts      # 文章列表 API → GET /api/posts
        └── [slug]/
            └── route.ts  # 文章详情 API → GET /api/posts/xxx
```

### 2.3 目录命名规则

| 目录名 | 网址 | 说明 |
|--------|------|------|
| `page.tsx` | `/` 或 `/xxx` | 页面文件 |
| `layout.tsx` | - | 布局文件（包裹页面） |
| `route.ts` | `/api/xxx` | API 接口 |
| `[slug]` | `/xxx` | 动态参数（如文章 ID） |
| `(group)` | - | 路由分组（不影响网址） |

### 2.4 特殊文件说明

```
page.tsx      → 页面内容（用户看到的）
layout.tsx    → 页面框架（导航栏、侧边栏等）
route.ts      → API 接口（后端逻辑）
loading.tsx   → 加载动画
error.tsx     → 错误页面
not-found.tsx → 404 页面
```

---

## 第三部分：前端页面是如何工作的？

### 3.1 页面组件（Page Component）

每个 `page.tsx` 就是一个页面，用 React 组件写成：

```tsx
// src/app/page.tsx（首页）
export default function HomePage() {
  return (
    <div>
      <h1>哄哄模拟器</h1>
      <p>输入 TA 生气的原因</p>
      <button>开始哄 TA</button>
    </div>
  )
}
```

**通俗解释**：
- `export default` = 导出这个组件（让其他文件能用）
- `function HomePage()` = 定义一个函数（组件就是函数）
- `return (...)` = 返回 HTML 内容（用户看到的部分）

### 3.2 组件化开发

把页面拆成小组件，像拼乐高一样：

```
首页 (page.tsx)
├── 标题组件
├── 输入框组件
├── 按钮组件
└── 登录弹窗组件 (login-modal.tsx)
```

**例子**：

```tsx
// src/components/game/login-modal.tsx
export function LoginModal() {
  return (
    <div className="弹窗">
      <input placeholder="手机号" />
      <button>获取验证码</button>
      <button>登录</button>
    </div>
  )
}

// src/app/page.tsx 中使用
import { LoginModal } from '@/components/game/login-modal'

export default function HomePage() {
  return (
    <div>
      <LoginModal />  {/* 直接使用组件 */}
    </div>
  )
}
```

### 3.3 样式怎么写？

使用 **Tailwind CSS**（原子化 CSS）：

```tsx
// 传统 CSS
<button style="background: pink; padding: 10px; border-radius: 8px;">
  按钮
</button>

// Tailwind CSS（推荐）
<button className="bg-pink-300 px-4 py-2 rounded-lg">
  按钮
</button>
```

**常用类名对照**：

| Tailwind 类名 | CSS 属性 | 效果 |
|--------------|---------|------|
| `bg-pink-300` | `background-color: #F9A8D4` | 粉色背景 |
| `text-white` | `color: white` | 白色文字 |
| `px-4` | `padding-left/right: 16px` | 左右内边距 |
| `py-2` | `padding-top/bottom: 8px` | 上下内边距 |
| `rounded-lg` | `border-radius: 8px` | 圆角 |
| `flex` | `display: flex` | 弹性布局 |
| `gap-2` | `gap: 8px` | 子元素间距 |

---

## 第四部分：后端 API 是如何工作的？

### 4.1 API 路由（Route Handler）

每个 `route.ts` 就是一个 API 接口：

```tsx
// src/app/api/chat/route.ts
import { NextResponse } from 'next/server'

// 处理 POST 请求
export async function POST(request: Request) {
  // 1. 获取请求数据
  const body = await request.json()
  const { message, history } = body
  
  // 2. 调用 AI 模型
  const aiResponse = await callAI(message, history)
  
  // 3. 返回结果
  return NextResponse.json({
    success: true,
    data: aiResponse
  })
}
```

**通俗解释**：
- `POST` = 处理 POST 请求（提交数据）
- `request.json()` = 读取前端发来的数据
- `NextResponse.json()` = 返回 JSON 数据给前端

### 4.2 API 的 HTTP 方法

| 方法 | 用途 | 例子 |
|------|------|------|
| `GET` | 获取数据 | 获取文章列表 |
| `POST` | 创建数据 | 发送 AI 对话 |
| `PUT` | 更新数据 | 修改用户资料 |
| `DELETE` | 删除数据 | 删除文章 |

**例子**：

```tsx
// GET 请求（获取数据）
export async function GET(request: Request) {
  const posts = await getPostsFromDatabase()
  return NextResponse.json({ data: posts })
}

// POST 请求（提交数据）
export async function POST(request: Request) {
  const body = await request.json()
  await saveToDatabase(body)
  return NextResponse.json({ success: true })
}
```

### 4.3 前端如何调用 API？

```tsx
// 前端代码（组件中）
async function sendMessage(message: string) {
  // 1. 发送请求到 API
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  })
  
  // 2. 读取响应
  const result = await response.json()
  
  // 3. 使用数据
  if (result.success) {
    console.log('AI 回复:', result.data)
  }
}
```

**通俗解释**：
- `fetch('/api/chat')` = 打电话给后端
- `method: 'POST'` = 说"我要提交数据"
- `body: JSON.stringify(...)` = 把数据打包成 JSON
- `response.json()` = 拆开后端的回复

---

## 第五部分：前端和后端的协作

### 5.1 数据流向图

```
┌─────────────────────────────────────────────────────────
│                    哄哄模拟器数据流                        │
─────────────────────────────────────────────────────────┘

用户操作
   │
   │ 点击"开始游戏"
   ▼
前端页面 (page.tsx)
   │
   │ fetch('/api/init')
   ▼
后端 API (route.ts)
   │
   │ 调用 LLM 模型
   ▼
AI 服务 (coze-coding-dev-sdk)
   │
   │ 返回初始耐心值
   ▼
后端 API → 前端页面 → 显示给用户
```

### 5.2 完整示例：AI 对话

#### 前端（发送消息）

```tsx
// src/app/chat/page.tsx
async function sendToAI(userMessage: string) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: userMessage,
      history: chatHistory
    })
  })
  
  const result = await response.json()
  return result.data.aiReply
}
```

#### 后端（处理请求）

```tsx
// src/app/api/chat/route.ts
export async function POST(request: Request) {
  const { message, history } = await request.json()
  
  // 调用 AI 模型
  const aiReply = await generateAIResponse(message, history)
  
  return NextResponse.json({
    success: true,
    data: { aiReply }
  })
}
```

#### 数据格式

```json
// 前端发送给后端
{
  "message": "对不起，我错了",
  "history": [
    {"role": "ai", "content": "哼！"},
    {"role": "user", "content": "怎么了？"}
  ]
}

// 后端返回给前端
{
  "success": true,
  "data": {
    "aiReply": "知道错哪了吗？",
    "patienceChange": +10
  }
}
```

---

## 第六部分：关键技术点

### 6.1 React 组件基础

#### 函数组件

```tsx
// 最简单的组件
function Hello() {
  return <h1>你好！</h1>
}

// 带参数的组件
function Greeting({ name }: { name: string }) {
  return <h1>你好，{name}！</h1>
}

// 使用组件
<Greeting name="小明" />
```

#### Props（参数传递）

```tsx
// 父组件
function Parent() {
  return <Child title="标题" count={5} />
}

// 子组件
function Child({ title, count }: { title: string; count: number }) {
  return (
    <div>
      <h1>{title}</h1>
      <p>数量：{count}</p>
    </div>
  )
}
```

#### State（状态管理）

```tsx
import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)  // 定义状态
  
  return (
    <div>
      <p>计数：{count}</p>
      <button onClick={() => setCount(count + 1)}>
        +1
      </button>
    </div>
  )
}
```

**通俗解释**：
- `useState(0)` = 创建一个变量 `count`，初始值是 0
- `setCount(1)` = 修改 `count` 的值为 1
- 修改后页面会自动刷新

### 6.2 Hooks（钩子函数）

#### useEffect（副作用）

```tsx
import { useEffect } from 'react'

function Page() {
  useEffect(() => {
    // 页面加载时执行
    console.log('页面加载了！')
    
    // 可以调用 API
    fetchData()
  }, [])  // [] 表示只执行一次
  
  return <div>页面内容</div>
}
```

#### 自定义 Hook

```tsx
// src/hooks/use-game.ts
export function useGame() {
  const [patience, setPatience] = useState(100)
  const [mood, setMood] = useState('happy')
  
  function updatePatience(change: number) {
    setPatience(prev => prev + change)
  }
  
  return { patience, mood, updatePatience }
}

// 使用
function ChatPage() {
  const { patience, updatePatience } = useGame()
  
  return <div>耐心值：{patience}</div>
}
```

### 6.3 TypeScript 基础

#### 类型定义

```tsx
// 定义数据类型
interface GameRecord {
  id: number
  reason: string
  rank: string
  score: number
  created_at: string
}

// 使用类型
function saveRecord(record: GameRecord) {
  console.log(record.id)  // TypeScript 会检查类型
}

// 错误示例（TypeScript 会报错）
saveRecord({ id: "abc" })  // ❌ id 应该是 number
```

#### 常用类型

| 类型 | 说明 | 例子 |
|------|------|------|
| `string` | 字符串 | `"hello"` |
| `number` | 数字 | `123` |
| `boolean` | 布尔值 | `true` |
| `any` | 任意类型 | 不推荐 |
| `Array<T>` | 数组 | `string[]` |
| `object` | 对象 | `{name: "小明"}` |

### 6.4 路由系统

#### 静态路由

```
src/app/about/page.tsx  →  /about
src/app/blog/page.tsx   →  /blog
```

#### 动态路由

```
src/app/blog/[slug]/page.tsx  →  /blog/任意文字
src/app/user/[id]/page.tsx    →  /user/123
```

**获取动态参数**：

```tsx
// src/app/blog/[slug]/page.tsx
export default function BlogPost({ params }: { params: { slug: string } }) {
  return <h1>文章：{params.slug}</h1>
}
```

#### 路由跳转

```tsx
import { useRouter } from 'next/navigation'

function Page() {
  const router = useRouter()
  
  function goToChat() {
    router.push('/chat')  // 跳转到 /chat
  }
  
  return <button onClick={goToChat}>开始游戏</button>
}
```

### 6.5 数据获取

#### Server Component（服务端组件）

```tsx
// 直接在组件中查询数据库（服务端执行）
async function BlogList() {
  const posts = await getPostsFromDatabase()  // 服务端代码
  
  return (
    <div>
      {posts.map(post => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  )
}
```

#### Client Component（客户端组件）

```tsx
'use client'  // 标记为客户端组件

import { useEffect, useState } from 'react'

function BlogList() {
  const [posts, setPosts] = useState([])
  
  useEffect(() => {
    // 客户端调用 API
    fetch('/api/posts').then(res => res.json()).then(setPosts)
  }, [])
  
  return <div>...</div>
}
```

**区别**：

| 特性 | Server Component | Client Component |
|------|------------------|------------------|
| 执行位置 | 服务器 | 浏览器 |
| 数据库访问 | ✅ 可以直接访问 | ❌ 需要通过 API |
| 交互性 | ❌ 不能用 useState | ✅ 可以用 useState |
| 加载速度 | 快（服务端渲染） | 慢（客户端渲染） |

---

## 第七部分：项目中的实际应用

### 7.1 哄哄模拟器的页面结构

```
用户访问流程：

首页 (/)
  │
  ├─ 输入生气原因
  ├─ 点击"开始哄 TA"
  │
  ▼
对话页 (/chat)
  │
  ├─ 语音对话
  ├─ 耐心值变化
  │
  ▼
结算页 (/result)
  │
  ├─ 显示段位
  ├─ AI 点评
  │
  ▼
历史页 (/history)
  │
  └─ 查看所有记录
```

### 7.2 关键文件解析

#### 首页 (`src/app/page.tsx`)

```tsx
// 功能：输入生气原因，开始游戏
export default function HomePage() {
  const [reason, setReason] = useState('')
  
  function handleStart() {
    // 保存原因，跳转到对话页
    sessionStorage.setItem('game-reason', reason)
    window.location.href = '/chat'
  }
  
  return (
    <div>
      <input value={reason} onChange={e => setReason(e.target.value)} />
      <button onClick={handleStart}>开始哄 TA</button>
    </div>
  )
}
```

#### 对话页 (`src/app/chat/page.tsx`)

```tsx
// 功能：AI 对话，语音交互
export default function ChatPage() {
  const [messages, setMessages] = useState([])
  const [patience, setPatience] = useState(100)
  
  async function sendMessage(audio: Blob) {
    // 1. 语音转文字
    const text = await asr(audio)
    
    // 2. 发送 AI 对话
    const response = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message: text })
    })
    
    // 3. 更新耐心值
    const { patienceChange } = await response.json()
    setPatience(prev => prev + patienceChange)
  }
  
  return <div>对话界面...</div>
}
```

#### AI 对话 API (`src/app/api/chat/route.ts`)

```tsx
// 功能：调用 LLM 生成 AI 回复
export async function POST(request: Request) {
  const { message, history } = await request.json()
  
  // 调用 AI 模型
  const response = await llm.chat({
    messages: [
      { role: 'system', content: '你是生气的女朋友...' },
      ...history,
      { role: 'user', content: message }
    ]
  })
  
  return NextResponse.json({
    success: true,
    data: {
      aiReply: response.content,
      patienceChange: response.patienceChange
    }
  })
}
```

---

## 第八部分：最佳实践

### 8.1 文件组织

```
✅ 好的做法
src/
├── app/              # 页面和 API
├── components/       # 可复用组件
│   ├── ui/           # 基础组件（按钮、输入框）
│   └── game/         # 业务组件（头像、气泡）
├── hooks/            # 自定义 Hook
├── lib/              # 工具函数
└── storage/          # 数据库相关

 不好的做法
src/
├── everything.tsx    # 所有代码写一个文件
├── utils.js          # 混用 JS 和 TS
└── ...
```

### 8.2 命名规范

| 类型 | 命名规则 | 例子 |
|------|---------|------|
| 组件文件 | PascalCase | `LoginModal.tsx` |
| 工具文件 | camelCase | `utils.ts` |
| API 路由 | kebab-case | `game-records/route.ts` |
| 变量/函数 | camelCase | `getUserInfo()` |
| 常量 | UPPER_SNAKE_CASE | `MAX_PATIENCE` |

### 8.3 代码复用

```tsx
// ❌ 重复代码
function Page1() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  
  useEffect(() => {
    setLoading(true)
    fetch('/api/data').then(res => res.json()).then(data => {
      setData(data)
      setLoading(false)
    })
  }, [])
  
  return <div>{loading ? '加载中...' : data}</div>
}

function Page2() {
  // 同样的代码再写一遍...
}

// ✅ 提取自定义 Hook
function useFetch(url: string) {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  
  useEffect(() => {
    setLoading(true)
    fetch(url).then(res => res.json()).then(data => {
      setData(data)
      setLoading(false)
    })
  }, [url])
  
  return { loading, data }
}

// 使用
function Page1() {
  const { loading, data } = useFetch('/api/data')
  return <div>{loading ? '加载中...' : data}</div>
}

function Page2() {
  const { loading, data } = useFetch('/api/other-data')
  return <div>{loading ? '加载中...' : data}</div>
}
```

---

## 第九部分：常见问题

### 9.1 页面不更新？

```tsx
// ❌ 直接修改状态（不会触发更新）
state.value = 123

// ✅ 使用 setState
setState(123)
```

### 9.2 API 调用失败？

```tsx
// 检查 1：路径是否正确
fetch('/api/chat')  // 不是 '/api/chat.ts'

// 检查 2：方法是否正确
fetch('/api/chat', { method: 'POST' })  // GET 还是 POST？

// 检查 3：数据格式是否正确
body: JSON.stringify({ message: 'hello' })  // 要转成 JSON
```

### 9.3 组件不渲染？

```tsx
//  忘记 return
function Component() {
  <div>内容</div>  // 没有 return！
}

// ✅ 正确写法
function Component() {
  return <div>内容</div>
}
```

### 9.4 TypeScript 报错？

```tsx
// ❌ 类型不匹配
const count: number = "hello"  // string 不能赋给 number

// ✅ 正确类型
const count: number = 123
```

---

## 第十部分：学习路线

### 10.1 入门阶段（1-2 周）

- [ ] 理解 React 组件基础
- [ ] 学习 JSX 语法（HTML + JavaScript）
- [ ] 掌握 Props 和 State
- [ ] 了解文件即路由的概念

### 10.2 进阶阶段（2-4 周）

- [ ] 学习 TypeScript 基础类型
- [ ] 掌握 useEffect 和自定义 Hook
- [ ] 学习 Tailwind CSS 样式
- [ ] 理解前后端数据流

### 10.3 高级阶段（1-2 月）

- [ ] 学习 Server Component vs Client Component
- [ ] 掌握 API 路由和数据库集成
- [ ] 学习性能优化（懒加载、缓存）
- [ ] 了解部署和运维

### 10.4 推荐资源

| 资源 | 类型 | 链接 |
|------|------|------|
| Next.js 官方文档 | 文档 | nextjs.org/docs |
| React 官方文档 | 文档 | react.dev |
| TypeScript 手册 | 文档 | typescriptlang.org |
| Tailwind CSS 文档 | 文档 | tailwindcss.com |

---

## 总结

Next.js 是一个**全栈框架**，让前端和后端写在一起：

| 概念 | 通俗解释 | 例子 |
|------|---------|------|
| **文件即路由** | 文件名就是网址 | `chat/page.tsx` → `/chat` |
| **组件化** | 页面拆成小组件 | 按钮、输入框、弹窗 |
| **API 路由** | 后端接口写在项目里 | `api/chat/route.ts` |
| **React 基础** | 组件 = 函数 + JSX | `function Page() { return <div/> }` |
| **TypeScript** | 带类型的 JavaScript | `const count: number = 123` |
| **Tailwind CSS** | 原子化 CSS | `className="bg-pink-300"` |

**记住这个公式**：

```
Next.js 项目 = 页面组件 (page.tsx) + API 接口 (route.ts) + 可复用组件 (components/)
```

按照这个笔记学习，你就能掌握 Next.js 的核心概念，独立开发 AI 产品了！
