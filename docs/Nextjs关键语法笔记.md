# Next.js 关键语法 — AI 产品开发必读

> 只讲做 AI 产品必须知道的语法
> 用哄哄模拟器真实代码举例
> 五年级小学生也能看懂

---

## 一、组件：页面的基本单位

### 1.1 什么是组件？

**组件 = 一个函数 + 返回 HTML**

```tsx
// 最简单的组件
export default function HomePage() {
  return (
    <div>
      <h1>哄哄模拟器</h1>
      <p>输入 TA 生气的原因</p>
    </div>
  )
}
```

**通俗解释**：
- `export default` = 把这个组件交出去，让其他文件能用
- `function HomePage()` = 定义一个函数，名字叫 HomePage
- `return (...)` = 返回 HTML 内容（用户看到的部分）

### 1.2 组件可以嵌套

```tsx
// 小组件：按钮
function StartButton() {
  return <button>开始游戏</button>
}

// 大组件：首页
export default function HomePage() {
  return (
    <div>
      <h1>哄哄模拟器</h1>
      <StartButton />  {/* 使用小组件 */}
    </div>
  )
}
```

**就像乐高积木**：小组件拼成大组件，大组件拼成页面。

---

## 二、Props：组件之间传数据

### 2.1 父传子

```tsx
// 子组件：接收参数
function Title({ text }: { text: string }) {
  return <h1>{text}</h1>
}

// 父组件：传递参数
export default function HomePage() {
  return <Title text="哄哄模拟器" />
}
```

**通俗解释**：
- `{ text }: { text: string }` = 这个组件需要一个叫 `text` 的参数，类型是字符串
- `<Title text="哄哄模拟器" />` = 使用组件时，把"哄哄模拟器"传给 `text`

### 2.2 实际例子：聊天气泡

```tsx
// 聊天气泡组件
function ChatBubble({ message, isAI }: { message: string; isAI: boolean }) {
  return (
    <div className={isAI ? 'bg-pink-100' : 'bg-blue-100'}>
      <p>{message}</p>
    </div>
  )
}

// 使用
<ChatBubble message="哼！" isAI={true} />
<ChatBubble message="怎么了？" isAI={false} />
```

---

## 三、State：让页面"活"起来

### 3.1 useState：记住变化的数据

```tsx
import { useState } from 'react'

export default function HomePage() {
  const [reason, setReason] = useState('')  // 定义状态
  
  return (
    <div>
      <input 
        value={reason} 
        onChange={(e) => setReason(e.target.value)} 
      />
      <p>你输入了：{reason}</p>
    </div>
  )
}
```

**通俗解释**：
- `useState('')` = 创建一个变量 `reason`，初始值是空字符串
- `setReason('新值')` = 修改 `reason` 的值
- 修改后，页面会**自动刷新**显示新值

### 3.2 实际例子：耐心值显示

```tsx
import { useState } from 'react'

export default function ChatPage() {
  const [patience, setPatience] = useState(100)  // 初始耐心值 100
  
  function handleGoodReply() {
    setPatience(patience + 10)  // 耐心值 +10
  }
  
  function handleBadReply() {
    setPatience(patience - 20)  // 耐心值 -20
  }
  
  return (
    <div>
      <p>耐心值：{patience}</p>
      <button onClick={handleGoodReply}>说好听的话</button>
      <button onClick={handleBadReply}>说难听的话</button>
    </div>
  )
}
```

### 3.3 多个状态

```tsx
const [messages, setMessages] = useState([])      // 对话列表
const [patience, setPatience] = useState(100)     // 耐心值
const [isRecording, setIsRecording] = useState(false)  // 是否录音中
```

---

## 四、useEffect：页面加载时做事

### 4.1 基本用法

```tsx
import { useEffect } from 'react'

export default function ChatPage() {
  useEffect(() => {
    // 页面加载时执行
    console.log('页面加载了！')
    
    // 可以调用 API
    fetch('/api/init').then(res => res.json())
  }, [])  // [] 表示只执行一次
  
  return <div>对话页面</div>
}
```

**通俗解释**：
- `useEffect(() => {...}, [])` = 页面加载后执行里面的代码
- `[]` = 只执行一次（如果不写 `[]`，每次状态变化都会执行）

### 4.2 实际例子：加载历史记录

```tsx
import { useEffect, useState } from 'react'

export default function HistoryPage() {
  const [records, setRecords] = useState([])
  
  useEffect(() => {
    // 页面加载时，从 API 获取历史记录
    fetch('/api/game-records')
      .then(res => res.json())
      .then(data => setRecords(data))
  }, [])
  
  return (
    <div>
      <h1>历史记录</h1>
      {records.map(record => (
        <div key={record.id}>{record.reason}</div>
      ))}
    </div>
  )
}
```

---

## 五、fetch：调用后端 API

### 5.1 GET 请求（获取数据）

```tsx
async function getPosts() {
  const response = await fetch('/api/posts')
  const result = await response.json()
  return result.data
}
```

**通俗解释**：
- `fetch('/api/posts')` = 打电话给后端，要数据
- `await` = 等待结果回来（不着急，等一等）
- `response.json()` = 把结果拆成 JSON 格式

### 5.2 POST 请求（发送数据）

```tsx
async function sendMessage(message: string) {
  const response = await fetch('/api/chat', {
    method: 'POST',              // 告诉后端：我要提交数据
    headers: {
      'Content-Type': 'application/json'  // 数据格式是 JSON
    },
    body: JSON.stringify({       // 把数据打包成 JSON
      message: message,
      history: []
    })
  })
  
  const result = await response.json()
  return result.data
}
```

### 5.3 实际例子：AI 对话

```tsx
async function talkToAI(userMessage: string) {
  // 1. 发送消息给后端
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: userMessage,
      history: messages
    })
  })
  
  // 2. 读取 AI 回复
  const result = await response.json()
  
  // 3. 更新页面
  if (result.success) {
    setMessages([...messages, { role: 'ai', content: result.data.aiReply }])
    setPatience(patience + result.data.patienceChange)
  }
}
```

---

## 六、API 路由：后端接口怎么写

### 6.1 基本结构

```tsx
// src/app/api/chat/route.ts
import { NextResponse } from 'next/server'

// 处理 POST 请求
export async function POST(request: Request) {
  // 1. 读取前端发来的数据
  const body = await request.json()
  const { message, history } = body
  
  // 2. 处理业务逻辑
  const aiReply = '我是 AI 回复'
  
  // 3. 返回结果给前端
  return NextResponse.json({
    success: true,
    data: { aiReply }
  })
}
```

**通俗解释**：
- `POST(request: Request)` = 处理 POST 请求，`request` 是前端发来的数据
- `request.json()` = 读取前端发来的 JSON 数据
- `NextResponse.json(...)` = 返回 JSON 数据给前端

### 6.2 实际例子：AI 对话 API

```tsx
import { NextResponse } from 'next/server'
import { llm } from '@/lib/llm'

export async function POST(request: Request) {
  // 1. 读取请求数据
  const { message, history } = await request.json()
  
  // 2. 调用 AI 模型
  const response = await llm.chat({
    messages: [
      { role: 'system', content: '你是生气的女朋友...' },
      ...history,
      { role: 'user', content: message }
    ]
  })
  
  // 3. 返回结果
  return NextResponse.json({
    success: true,
    data: {
      aiReply: response.content,
      patienceChange: response.patienceChange
    }
  })
}
```

### 6.3 GET 请求例子

```tsx
// src/app/api/posts/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseClient } from '@/lib/supabase-browser'

export async function GET() {
  const client = getSupabaseClient()
  
  // 从数据库查询文章
  const { data, error } = await client
    .from('posts')
    .select('*')
    .eq('published', true)
  
  if (error) {
    return NextResponse.json({ success: false, error: error.message })
  }
  
  return NextResponse.json({ success: true, data })
}
```

---

## 七、条件渲染：根据情况显示不同内容

### 7.1 if-else

```tsx
export default function ChatPage() {
  const [patience, setPatience] = useState(100)
  
  if (patience <= 0) {
    return <div>游戏结束！TA 走了...</div>
  }
  
  return <div>耐心值：{patience}</div>
}
```

### 7.2 三元表达式

```tsx
{patience > 50 ? (
  <p className="text-green-500">TA 心情不错</p>
) : (
  <p className="text-red-500">TA 很生气！</p>
)}
```

**通俗解释**：
- `条件 ? 真 : 假` = 如果条件成立，显示前面的；否则显示后面的

### 7.3 实际例子：登录状态

```tsx
export default function HomePage() {
  const [user, setUser] = useState(null)
  
  return (
    <div>
      {user ? (
        <div>
          <p>欢迎，{user.nickname}</p>
          <button>开始游戏</button>
        </div>
      ) : (
        <div>
          <p>请先登录</p>
          <button>登录/注册</button>
        </div>
      )}
    </div>
  )
}
```

---

## 八、列表渲染：显示多条数据

### 8.1 map 函数

```tsx
const messages = [
  { id: 1, role: 'ai', content: '哼！' },
  { id: 2, role: 'user', content: '怎么了？' },
  { id: 3, role: 'ai', content: '你猜！' }
]

{messages.map(msg => (
  <div key={msg.id}>
    <p>{msg.role}: {msg.content}</p>
  </div>
))}
```

**通俗解释**：
- `messages.map(msg => ...)` = 把每条消息都变成 HTML
- `key={msg.id}` = 给每个元素一个唯一 ID（React 需要）

### 8.2 实际例子：历史记录列表

```tsx
export default function HistoryPage() {
  const [records, setRecords] = useState([])
  
  return (
    <div>
      {records.map(record => (
        <div key={record.id} className="card">
          <h3>{record.reason}</h3>
          <p>段位：{record.rank}</p>
          <p>评分：{record.score}</p>
          <p>时间：{record.created_at}</p>
        </div>
      ))}
    </div>
  )
}
```

---

## 九、TypeScript：给代码加类型

### 9.1 基本类型

```tsx
const name: string = '小明'        // 字符串
const age: number = 10             // 数字
const isStudent: boolean = true    // 布尔值
```

### 9.2 定义数据结构

```tsx
// 定义游戏记录的类型
interface GameRecord {
  id: number
  reason: string
  rank: string
  score: number
  created_at: string
}

// 使用类型
function saveRecord(record: GameRecord) {
  console.log(record.id)      // ✅ TypeScript 知道 id 是数字
  console.log(record.reason)  // ✅ TypeScript 知道 reason 是字符串
}
```

### 9.3 函数参数类型

```tsx
// 定义参数类型
function sendMessage(message: string, history: Message[]) {
  // ...
}

// 定义返回值类型
function getPatience(): number {
  return 100
}
```

### 9.4 实际例子：API 请求类型

```tsx
// 定义请求数据的类型
interface ChatRequest {
  message: string
  history: Message[]
}

// 定义响应数据的类型
interface ChatResponse {
  success: boolean
  data: {
    aiReply: string
    patienceChange: number
  }
}

// 使用
async function talkToAI(request: ChatRequest): Promise<ChatResponse> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify(request)
  })
  return response.json()
}
```

---

## 十、事件处理：用户点击、输入等

### 10.1 点击事件

```tsx
<button onClick={() => {
  console.log('按钮被点击了')
  setPatience(patience + 10)
}}>
  加耐心值
</button>
```

### 10.2 输入事件

```tsx
<input 
  value={reason}
  onChange={(e) => setReason(e.target.value)}
  placeholder="输入生气原因"
/>
```

**通俗解释**：
- `onChange` = 当用户输入时触发
- `e.target.value` = 用户输入的内容

### 10.3 实际例子：语音录制

```tsx
export default function ChatPage() {
  const [isRecording, setIsRecording] = useState(false)
  
  function handleMicPress() {
    setIsRecording(true)
    // 开始录音...
  }
  
  function handleMicRelease() {
    setIsRecording(false)
    // 停止录音，发送...
  }
  
  return (
    <button
      onMouseDown={handleMicPress}
      onMouseUp={handleMicRelease}
    >
      {isRecording ? '松开结束' : '按住说话'}
    </button>
  )
}
```

---

## 十一、路由跳转：页面之间切换

### 11.1 使用 useRouter

```tsx
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()
  
  function goToChat() {
    router.push('/chat')  // 跳转到对话页
  }
  
  return <button onClick={goToChat}>开始游戏</button>
}
```

### 11.2 带参数跳转

```tsx
// 跳转到文章详情
router.push(`/blog/${slug}`)

// 跳转并传递数据
sessionStorage.setItem('game-reason', reason)
router.push('/chat')
```

---

## 十二、完整示例：哄哄模拟器首页

```tsx
'use client'  // 标记为客户端组件

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  // 1. 定义状态
  const [reason, setReason] = useState('')
  const [user, setUser] = useState(null)
  const router = useRouter()
  
  // 2. 处理开始游戏
  function handleStart() {
    if (!reason.trim()) {
      alert('请输入生气原因')
      return
    }
    
    // 保存原因
    sessionStorage.setItem('game-reason', reason)
    
    // 跳转到对话页
    router.push('/chat')
  }
  
  // 3. 返回页面内容
  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-8">
          哄哄模拟器
        </h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              TA 为什么生气？
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="例如：忘了纪念日"
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>
          
          <button
            onClick={handleStart}
            className="w-full bg-pink-300 text-white py-3 rounded-lg font-medium hover:bg-pink-400"
          >
            开始哄 TA
          </button>
        </div>
      </div>
    </div>
  )
}
```

**代码解读**：

| 代码 | 作用 |
|------|------|
| `'use client'` | 标记为客户端组件（可以用 useState） |
| `useState('')` | 创建状态变量 |
| `useRouter()` | 获取路由跳转工具 |
| `onChange` | 监听用户输入 |
| `onClick` | 监听用户点击 |
| `router.push()` | 跳转到其他页面 |
| `className="..."` | Tailwind CSS 样式 |

---

## 十三、做 AI 产品必须记住的语法

### 13.1 页面组件模板

```tsx
'use client'

import { useState, useEffect } from 'react'

export default function PageName() {
  // 1. 定义状态
  const [data, setData] = useState(null)
  
  // 2. 页面加载时做事
  useEffect(() => {
    fetchData()
  }, [])
  
  // 3. 定义函数
  function handleClick() {
    // ...
  }
  
  // 4. 返回 HTML
  return (
    <div>
      {/* 页面内容 */}
    </div>
  )
}
```

### 13.2 API 接口模板

```tsx
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  // 1. 读取请求数据
  const body = await request.json()
  
  // 2. 处理业务逻辑
  const result = await doSomething(body)
  
  // 3. 返回结果
  return NextResponse.json({
    success: true,
    data: result
  })
}
```

### 13.3 调用 API 模板

```tsx
async function callAPI() {
  const response = await fetch('/api/xxx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: 'value' })
  })
  
  const result = await response.json()
  
  if (result.success) {
    // 成功处理
  } else {
    // 失败处理
  }
}
```

---

## 总结：做 AI 产品需要掌握的语法

| 语法 | 用途 | 重要程度 |
|------|------|---------|
| `useState` | 记住变化的数据 | ⭐⭐⭐⭐⭐ |
| `useEffect` | 页面加载时做事 | ⭐⭐⭐⭐ |
| `fetch` | 调用后端 API | ⭐⭐⭐⭐ |
| `map` | 显示列表数据 | ⭐⭐⭐⭐ |
| 条件渲染 | 根据情况显示不同内容 | ⭐⭐⭐⭐ |
| 事件处理 | 响应用户操作 | ⭐⭐⭐⭐⭐ |
| TypeScript 类型 | 减少错误 | ⭐⭐⭐ |
| API 路由 | 写后端接口 | ⭐⭐⭐⭐ |

**记住这个公式**：

```
AI 产品 = 页面组件 (useState + fetch) + API 接口 (调用 AI 模型)
```

按照这个笔记，你就能看懂和编写 Next.js 的 AI 产品代码了！
