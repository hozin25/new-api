# New API 深色主题前端重设计规格文档

**日期：** 2026-06-29  
**作者：** AI Assistant  
**状态：** 待审阅

---

## 概述

本文档描述 New API 项目前端的深色主题重设计方案。目标是在保留所有现有功能的基础上，采用深色科技风格重新设计所有页面的视觉呈现和用户体验。

### 设计目标

1. **视觉现代化** - 采用深色科技风格，提升专业感和未来感
2. **保持功能完整** - 不改变任何业务逻辑，只更新 UI 层
3. **提升用户体验** - 优化交互动效、信息密度、导航效率
4. **维护一致性** - 建立统一的设计系统，确保全站体验一致
5. **降低维护成本** - 复用现有 API 层和状态管理，专注 UI 改进

### 用户确认的设计方向

✓ **设计风格**: 深色科技风格（深色主题、霓虹色高亮、玻璃态效果）  
✓ **导航布局**: 侧边栏导航（左侧垂直导航，可折叠）  
✓ **展示密度**: 适中（平衡信息密度和可读性）  
✓ **重点范围**: 所有页面同等重视

---

## 实施方案

### 选定方案：渐进式重构（方案 A）

**核心策略：**
- 在现有 `web/default` 目录基础上进行改造
- 保留现有的目录结构、路由、API 调用、状态管理
- 建立深色主题设计系统
- 逐步替换布局组件和页面组件
- 使用 subagent 并行开发以提升速度

**优势：**
- 风险可控，可随时测试和回滚
- 复用已验证的业务逻辑，避免重复工作
- 工作量适中（预计 2-3 周）
- 可以边开发边测试，快速迭代

---

## 设计系统

### 色彩系统

#### 背景色阶

```css
--bg-deepest: #0a0a0a        /* 最深背景，用于主体背景 */
--bg-surface: #141414         /* 卡片和浮起表面 */
--bg-elevated: #1a1a1a        /* hover 状态、悬浮层 */
--bg-border: #262626          /* 分隔线、边框 */
--bg-glass: rgba(20,20,20,0.7) /* 玻璃态半透明背景 */
```

#### 文字色阶

```css
--text-primary: #e5e5e5      /* 主要文字，高对比度 */
--text-secondary: #a3a3a3    /* 次要文字、说明文字 */
--text-tertiary: #737373     /* 辅助信息、占位符 */
--text-disabled: #525252     /* 禁用状态文字 */
```

#### 强调色（霓虹高亮）

```css
/* 主色 - 蓝色系 */
--accent-primary: #3b82f6
--accent-primary-hover: #2563eb
--accent-primary-active: #1d4ed8

/* 语义色 */
--accent-success: #10b981     /* 成功、在线状态 */
--accent-warning: #f59e0b     /* 警告、待处理 */
--accent-danger: #ef4444      /* 错误、危险操作 */
--accent-info: #06b6d4        /* 信息提示 */
--accent-purple: #8b5cf6      /* 特殊状态、VIP */
```

#### 渐变色

```css
--gradient-primary: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)
--gradient-success: linear-gradient(135deg, #10b981 0%, #06b6d4 100%)
--gradient-danger: linear-gradient(135deg, #ef4444 0%, #f59e0b 100%)
```

### 间距系统

遵循 Tailwind CSS 默认间距，保持 8px 倍数：

```
xs: 4px    (0.5)
sm: 8px    (2)
md: 16px   (4)
lg: 24px   (6)
xl: 32px   (8)
2xl: 48px  (12)
3xl: 64px  (16)
```

### 圆角系统

```css
--radius-sm: 6px      /* 小元素：按钮、输入框 */
--radius-md: 8px      /* 常规：卡片内部元素 */
--radius-lg: 12px     /* 大元素：卡片、模态框 */
--radius-xl: 16px     /* 超大：特殊容器 */
--radius-full: 9999px /* 圆形：徽章、头像 */
```

### 阴影系统

```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.5)
--shadow-md: 0 4px 6px rgba(0,0,0,0.3), 0 1px 3px rgba(0,0,0,0.2)
--shadow-lg: 0 10px 15px rgba(0,0,0,0.4), 0 4px 6px rgba(0,0,0,0.3)
--shadow-xl: 0 20px 25px rgba(0,0,0,0.5), 0 10px 10px rgba(0,0,0,0.2)

/* 霓虹光晕 */
--shadow-glow-primary: 0 0 20px rgba(59,130,246,0.3)
--shadow-glow-success: 0 0 20px rgba(16,185,129,0.3)
--shadow-glow-danger: 0 0 20px rgba(239,68,68,0.3)
```

### 动效系统

```css
--transition-fast: 150ms ease-out      /* 快速响应：hover、focus */
--transition-base: 200ms ease-out      /* 基础：展开、收起 */
--transition-slow: 300ms ease-out      /* 慢速：页面切换 */

/* 缓动曲线 */
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1)
--ease-out: cubic-bezier(0, 0, 0.2, 1)
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55)
```

### 字体系统

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif
--font-mono: 'Fira Code', 'Consolas', 'Monaco', monospace

/* 字号 */
--text-xs: 0.75rem    /* 12px - 辅助信息 */
--text-sm: 0.875rem   /* 14px - 次要文字 */
--text-base: 1rem     /* 16px - 主要文字 */
--text-lg: 1.125rem   /* 18px - 小标题 */
--text-xl: 1.25rem    /* 20px - 标题 */
--text-2xl: 1.5rem    /* 24px - 大标题 */
--text-3xl: 1.875rem  /* 30px - 页面标题 */

/* 行高 */
--leading-tight: 1.25
--leading-normal: 1.5
--leading-relaxed: 1.75
```

---

## 核心布局设计

### 整体布局结构

```
┌────────────────────────────────────────────┐
│                                            │
│  ┌──────┐  ┌──────────────────────────┐  │
│  │      │  │  Header (顶栏)           │  │
│  │      │  ├──────────────────────────┤  │
│  │ Side │  │                          │  │
│  │ bar  │  │  Main Content            │  │
│  │      │  │                          │  │
│  │ (可  │  │  (可滚动)                │  │
│  │ 折叠)│  │                          │  │
│  │      │  │                          │  │
│  │      │  │                          │  │
│  └──────┘  └──────────────────────────┘  │
│                                            │
└────────────────────────────────────────────┘
```

### 侧边栏 (AppSidebar)

#### 尺寸规格

```
展开状态宽度: 240px
折叠状态宽度: 64px
过渡时间: 200ms ease-out
```

#### 结构设计

```
┌─────────────────────┐
│ Logo 区域           │  ← 高度 64px，可折叠时显示图标
├─────────────────────┤
│                     │
│ 主导航菜单          │  ← flex-1，可滚动
│  📊 Dashboard       │
│  🔌 Channels        │
│  🔑 Keys            │
│  🤖 Models          │
│  👥 Users           │
│  📝 Logs            │
│  ⚙️  Settings       │
│                     │
├─────────────────────┤
│ 用户信息 & 操作     │  ← 固定底部，高度 72px
│  [头像] User Name   │
│  💳 余额 | 🚪 退出  │
└─────────────────────┘
```

#### 视觉特性

- **背景**: 玻璃态半透明 (`--bg-glass`) + `backdrop-blur(12px)`
- **边框**: 右侧 1px 边框 (`--bg-border`)
- **Logo 区域**: 渐变背景，展示品牌标识
- **导航项**:
  - 默认: 透明背景，文字 `--text-secondary`
  - Hover: 背景 `--bg-elevated`，文字 `--text-primary`
  - 激活: 左侧 3px 竖条 (`--accent-primary`)，背景渐变，文字 `--text-primary`，轻微霓虹光晕
  - 图标: 24x24，与文字对齐
  - 间距: py-3 px-4

#### 折叠状态

- 只显示图标（居中）
- Hover 时显示 Tooltip 提示文字
- Logo 区域只显示图标版本
- 用户信息区只显示头像

#### 交互动效

- 导航项 hover: 150ms 背景渐变 + 图标轻微放大 (scale: 1.05)
- 激活状态: 左侧竖条从上到下滑入 (150ms)
- 折叠/展开: 宽度变化 200ms + 文字淡入淡出

### 顶栏 (AppHeader)

#### 尺寸规格

```
高度: 64px
位置: sticky top-0
z-index: 40
```

#### 结构设计

```
┌──────────────────────────────────────────────────┐
│ [☰] 面包屑导航  [空白占位]  [🔍] [🔔] [👤] [⚙️] │
└──────────────────────────────────────────────────┘
```

#### 区域划分

**左侧区域 (flex items-center gap-4)**
- 折叠按钮 (仅移动端/小屏显示)
- 面包屑导航: 首页 / 当前页面

**右侧区域 (flex items-center gap-3)**
- 搜索按钮 (触发全局搜索 Command K)
- 通知图标 (带未读计数徽章)
- 用户头像下拉菜单
- 主题切换按钮 (深色/浅色)

#### 视觉特性

- **背景**: 玻璃态 + 模糊背景
- **边框**: 底部 1px 边框
- **阴影**: 滚动时添加阴影 (`--shadow-md`)
- **按钮样式**: 圆形背景 (40x40)，hover 时背景 `--bg-elevated`

### 主内容区 (AppLayout)

#### 容器规格

```css
max-width: 1400px
margin: 0 auto
padding: 32px
min-height: calc(100vh - 64px)
```

#### 页面结构模板

```
┌─────────────────────────────────────┐
│ 页面标题                            │
│ 操作按钮组                          │
├─────────────────────────────────────┤
│                                     │
│ 内容区域                            │
│ (卡片 / 表格 / 表单)                │
│                                     │
└─────────────────────────────────────┘
```

#### 页面标题规格

```tsx
<div className="mb-8">
  <h1 className="text-3xl font-bold text-primary mb-2">
    页面标题
  </h1>
  <p className="text-secondary">
    页面描述文字
  </p>
</div>
```

#### 操作按钮组

```tsx
<div className="flex items-center gap-3 mb-6">
  <Button variant="primary">主要操作</Button>
  <Button variant="secondary">次要操作</Button>
  <Button variant="ghost">辅助操作</Button>
</div>
```

---

## 核心组件设计

### Button 组件

#### 变体 (Variants)

**Primary (主要按钮)**
```css
background: var(--accent-primary)
color: white
hover: 背景变深 + 轻微向上移动 (translateY(-1px))
active: 背景更深 + 向下移动
disabled: 半透明 + 禁用鼠标
```

**Secondary (次要按钮)**
```css
background: var(--bg-elevated)
color: var(--text-primary)
border: 1px solid var(--bg-border)
hover: 背景变亮 + 边框高亮
```

**Ghost (幽灵按钮)**
```css
background: transparent
color: var(--text-secondary)
hover: 背景 var(--bg-elevated)
```

**Danger (危险按钮)**
```css
background: var(--accent-danger)
color: white
hover: 加深 + 光晕效果
```

#### 尺寸 (Sizes)

```css
sm: h-8 px-3 text-sm
md: h-10 px-4 text-base (默认)
lg: h-12 px-6 text-lg
```

#### 图标支持

```tsx
<Button>
  <Icon className="w-4 h-4 mr-2" />
  按钮文字
</Button>
```

### Card 组件

#### 基础样式

```css
background: var(--bg-surface)
border: 1px solid var(--bg-border)
border-radius: var(--radius-lg)
padding: 24px
box-shadow: var(--shadow-md)
```

#### 玻璃态变体

```css
background: var(--bg-glass)
backdrop-filter: blur(12px)
border: 1px solid rgba(255,255,255,0.1)
box-shadow: var(--shadow-lg)
```

#### 悬浮效果

```css
hover: 
  - transform: translateY(-2px)
  - box-shadow: var(--shadow-xl)
  - 过渡: 200ms ease-out
```

#### 卡片标题

```tsx
<Card>
  <Card.Header>
    <Card.Title>卡片标题</Card.Title>
    <Card.Actions>
      <Button size="sm">操作</Button>
    </Card.Actions>
  </Card.Header>
  <Card.Content>
    内容区域
  </Card.Content>
</Card>
```

### Input 组件

#### 基础样式

```css
background: var(--bg-elevated)
border: 1px solid var(--bg-border)
border-radius: var(--radius-sm)
height: 40px
padding: 0 12px
color: var(--text-primary)
font-size: var(--text-base)

placeholder:
  color: var(--text-tertiary)

focus:
  border-color: var(--accent-primary)
  box-shadow: 0 0 0 3px rgba(59,130,246,0.1)
  outline: none
```

#### 错误状态

```css
border-color: var(--accent-danger)
box-shadow: 0 0 0 3px rgba(239,68,68,0.1)
```

#### 图标支持

```tsx
<Input 
  leftIcon={<SearchIcon />}
  rightIcon={<CloseIcon />}
  placeholder="搜索..."
/>
```

### Badge 组件

#### 变体

**状态徽章**
```css
成功: bg-success/10, text-success, border-success/20
警告: bg-warning/10, text-warning, border-warning/20
错误: bg-danger/10, text-danger, border-danger/20
信息: bg-info/10, text-info, border-info/20
```

#### 尺寸

```css
sm: h-5 px-2 text-xs
md: h-6 px-3 text-sm (默认)
lg: h-7 px-4 text-base
```

#### 脉动效果 (在线状态)

```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.badge-pulse::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: inherit;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

### Table 组件

#### 基础结构

```tsx
<Table>
  <Table.Header>
    <Table.Row>
      <Table.Head>列标题</Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    <Table.Row>
      <Table.Cell>单元格内容</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table>
```

#### 样式规格

**表格容器**
```css
background: var(--bg-surface)
border: 1px solid var(--bg-border)
border-radius: var(--radius-lg)
overflow: hidden
```

**表头**
```css
background: var(--bg-elevated)
border-bottom: 1px solid var(--bg-border)
text-transform: uppercase
font-size: var(--text-xs)
font-weight: 600
letter-spacing: 0.05em
color: var(--text-secondary)
padding: 12px 16px
```

**表格行**
```css
border-bottom: 1px solid var(--bg-border)

hover:
  background: var(--bg-elevated)
  
selected:
  background: rgba(59,130,246,0.1)
  border-left: 3px solid var(--accent-primary)
```

**单元格**
```css
padding: 16px
color: var(--text-primary)
```

#### 空状态

```tsx
<Table.Empty>
  <EmptyIcon />
  <p>暂无数据</p>
  <Button>添加数据</Button>
</Table.Empty>
```

### Modal / Drawer 组件

#### Modal (模态框)

**遮罩层**
```css
background: rgba(0,0,0,0.7)
backdrop-filter: blur(4px)
z-index: 50
```

**内容容器**
```css
background: var(--bg-surface)
border-radius: var(--radius-xl)
box-shadow: var(--shadow-xl)
max-width: 600px (默认)
animation: scale-in 200ms ease-out
```

**动画**
```css
@keyframes scale-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
```

#### Drawer (抽屉)

```css
position: fixed
right: 0 (或 left: 0)
top: 0
height: 100vh
width: 400px (默认)
background: var(--bg-surface)
box-shadow: var(--shadow-xl)
animation: slide-in 200ms ease-out
z-index: 50
```

### Toast 组件

使用 `sonner` 库（已在项目中），自定义样式：

```css
background: var(--bg-surface)
border: 1px solid var(--bg-border)
border-radius: var(--radius-lg)
padding: 16px
box-shadow: var(--shadow-xl)

成功: border-left: 3px solid var(--accent-success)
错误: border-left: 3px solid var(--accent-danger)
警告: border-left: 3px solid var(--accent-warning)
信息: border-left: 3px solid var(--accent-info)
```

---

## 页面模块设计

### Dashboard 页面

#### 布局结构

```
┌─────────────────────────────────────────┐
│ Dashboard                                │
├─────────────────────────────────────────┤
│ [统计卡片 1] [统计卡片 2] [统计卡片 3] [统计卡片 4] │
├─────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────┐ │
│ │ 使用量趋势图表  │ │ 模型使用分布    │ │
│ │                 │ │                 │ │
│ └─────────────────┘ └─────────────────┘ │
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ 最近活动 / API 调用记录             │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

#### 统计卡片 (StatsCard)

**结构**
```tsx
<StatsCard>
  <div className="icon">{/* 图标，带渐变背景 */}</div>
  <div className="content">
    <p className="label">今日请求</p>
    <h3 className="value">12,345</h3>
    <p className="trend">
      <TrendIcon /> +12.5% vs 昨天
    </p>
  </div>
</StatsCard>
```

**样式特性**
- 玻璃态卡片背景
- 图标区域：圆形渐变背景 + 图标居中
- 数值动画：数字滚动效果（使用 `framer-motion` 或纯 CSS）
- 趋势指示器：上升绿色，下降红色
- Hover: 轻微上浮 + 霓虹光晕

#### 图表样式

使用 VChart，配置深色主题：

```javascript
const darkTheme = {
  background: 'transparent',
  color: [
    '#3b82f6', '#8b5cf6', '#10b981', 
    '#f59e0b', '#ef4444', '#06b6d4'
  ],
  axis: {
    domainLine: { stroke: '#262626' },
    grid: { stroke: '#1a1a1a' },
    label: { fill: '#a3a3a3' }
  },
  legend: {
    label: { fill: '#a3a3a3' }
  }
}
```

### Channels 页面（渠道管理）

#### 布局结构

```
┌─────────────────────────────────────────┐
│ 渠道管理                [+ 添加渠道]    │
├─────────────────────────────────────────┤
│ [筛选器] [搜索框] [排序]                │
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ 渠道列表表格                        │ │
│ │ ID | 名称 | 类型 | 状态 | 操作     │ │
│ │ ─────────────────────────────────  │ │
│ │  1 | OpenAI | openai | 🟢 | [...] │ │
│ │  2 | Claude | claude | 🔴 | [...] │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

#### 表格特性

**渠道图标列**
- 圆形背景（48x48）
- 提供商 logo 或默认图标
- 渐变背景根据提供商类型

**状态指示器**
- 在线：绿色脉动圆点 + "在线" 文字
- 离线：红色圆点 + "离线" 文字
- 测试中：黄色圆点 + "测试中" 文字

**操作按钮**
- 默认隐藏，hover 行时淡入显示
- 图标按钮：编辑、测试、删除
- 危险操作（删除）二次确认

---

## 实施计划

### 阶段 1: 基础设施（第 1 周）

**目标：建立设计系统和核心布局**

**任务清单：**
1. 创建新分支 `feat/dark-theme-redesign`
2. 建立 CSS 变量系统（`src/styles/theme.css`）
3. 创建核心布局组件
   - `AppSidebar` - 侧边栏
   - `AppHeader` - 顶栏
   - `AppLayout` - 整体布局容器
4. 创建基础 UI 组件
   - `Button`
   - `Card`
   - `Input`
   - `Badge`
   - `Modal`
   - `Drawer`
5. 配置 Tailwind CSS 深色主题

**并行任务（使用 subagent）：**
- Agent 1: 布局组件（Sidebar, Header, Layout）
- Agent 2: 基础 UI 组件（Button, Input, Card）
- Agent 3: 样式系统和主题配置

### 阶段 2: 核心页面（第 2 周）

**目标：迁移高频使用页面**

**任务清单：**
1. Dashboard 页面
2. Channels 页面
3. Keys 页面

**并行任务：**
- Agent 1: Dashboard 页面
- Agent 2: Channels 页面
- Agent 3: Keys 页面

### 阶段 3: 其他页面（第 3 周）

**目标：完成剩余页面和细节优化**

**任务清单：**
1. Models 页面
2. Users 页面
3. Logs 页面
4. Settings 页面
5. 响应式适配
6. 无障碍优化
7. 性能优化
8. 集成测试

**并行任务：**
- Agent 1: Models & Users 页面
- Agent 2: Logs & Settings 页面
- Agent 3: 响应式和无障碍优化
- Agent 4: 测试和文档

---

## 技术要求

### 需要保留的现有功能

1. **国际化 (i18n)** - 保持现有的 i18next 配置
2. **API 层** - 不修改现有的 API 调用逻辑
3. **状态管理** - 复用现有的 Zustand stores
4. **路由系统** - 保持现有的路由结构

### 浏览器支持

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

### 性能目标

- 首屏加载 < 2s
- 路由切换 < 300ms
- 交互响应 < 100ms

---

## 交付物清单

- [ ] 完整的设计系统代码
- [ ] 所有页面的深色主题版本
- [ ] 组件库文档
- [ ] 响应式适配完成
- [ ] 浏览器兼容性测试通过

---

**文档结束**
