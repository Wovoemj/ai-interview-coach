# AI 求职陪练官 - 设计系统

## 概述

基于 UI/UX Pro Max 技能优化的设计系统，旨在提供一致、现代、用户友好的界面体验。

## 设计原则

1. **一致性**：所有组件遵循统一的设计语言
2. **可访问性**：符合 WCAG AA/AAA 标准
3. **响应式**：适配各种设备尺寸
4. **性能**：优化动画和交互，确保流畅体验
5. **可维护性**：模块化组件，易于扩展和修改

## 颜色系统

### 主色调（Educational App 深色主题）

```css
--color-primary: #4F46E5;      /* 靛蓝 - 主要操作 */
--color-primary-light: #818CF8; /* 浅靛蓝 - 悬停状态 */
--color-primary-dark: #3730A3;  /* 深靛蓝 - 按下状态 */
--color-secondary: #10B981;    /* 翠绿 - 成功状态 */
--color-secondary-light: #34D399; /* 浅翠绿 */
--color-cta: #F97316;          /* 橙色 - 行动号召 */
--color-cta-light: #FB923C;    /* 浅橙色 */
```

### 中性色

```css
--color-background: #0a0a0f;   /* 深色背景 */
--color-foreground: #e2e8f0;   /* 浅色前景 */
--color-card: #111827;         /* 卡片背景 */
--color-card-hover: #1a2332;   /* 卡片悬停 */
--color-border: #1e293b;       /* 边框颜色 */
--color-muted: #64748b;        /* 次要文本 */
```

### 状态色

```css
--color-success: #22C55E;      /* 成功 */
--color-warning: #F59E0B;      /* 警告 */
--color-error: #EF4444;        /* 错误 */
```

## 字体系统

### 字体配对（Friendly SaaS）

```css
--font-sans: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

### 字体比例

```css
h1: clamp(2rem, 5vw, 3rem)
h2: clamp(1.5rem, 4vw, 2.25rem)
h3: clamp(1.25rem, 3vw, 1.875rem)
h4: 1.5rem
h5: 1.25rem
h6: 1.125rem
```

## 间距系统

```css
--spacing-xs: 0.25rem;   /* 4px */
--spacing-sm: 0.5rem;    /* 8px */
--spacing-md: 1rem;      /* 16px */
--spacing-lg: 1.5rem;    /* 24px */
--spacing-xl: 2rem;      /* 32px */
--spacing-2xl: 3rem;     /* 48px */
```

## 圆角系统

```css
--radius-sm: 0.375rem;   /* 6px */
--radius-md: 0.5rem;     /* 8px */
--radius-lg: 0.75rem;    /* 12px */
--radius-xl: 1rem;       /* 16px */
--radius-2xl: 1.5rem;    /* 24px */
```

## 阴影系统

```css
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
```

## 动画系统

### 过渡时间

- 微交互：150-200ms
- 状态变化：200-300ms
- 页面过渡：300-400ms
- 复杂动画：400-600ms

### 缓动函数

```css
--ease-out: cubic-bezier(0.33, 1, 0.68, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
--spring: cubic-bezier(0.34, 1.56, 0.64, 1);
```

## 组件库

### 核心组件

1. **Card** - 卡片容器
   - 变体：default, elevated, outlined, gradient
   - 间距：sm, md, lg
   - 支持悬停效果

2. **Button** - 按钮
   - 变体：primary, secondary, outline, ghost, danger
   - 尺寸：sm, md, lg
   - 支持加载状态、图标

3. **Badge** - 徽章
   - 变体：default, primary, secondary, success, warning, danger, outline
   - 尺寸：sm, md, lg

4. **Input** - 输入框
   - 支持标签、错误提示、图标
   - 文本域变体

5. **Modal** - 模态框
   - 尺寸：sm, md, lg, xl, full
   - 支持关闭按钮、遮罩点击、ESC 键

### 反馈组件

6. **Loading** - 加载状态
   - Spinner - 旋转加载
   - LoadingOverlay - 加载遮罩
   - Skeleton - 骨架屏

7. **EmptyState** - 空状态
   - 支持图标、标题、描述、操作按钮

8. **Progress** - 进度指示器
   - ProgressBar - 进度条
   - CircularProgress - 环形进度
   - StepProgress - 步骤进度

### 导航组件

9. **Tooltip** - 工具提示
   - 位置：top, bottom, left, right
   - 支持延迟显示

10. **Dropdown** - 下拉菜单
    - 支持对齐、分隔符、头部

11. **Tabs** - 标签页
    - 水平、垂直布局
    - 支持禁用状态

## 交互规范

### 焦点状态

```css
*:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
  border-radius: 4px;
}
```

### 减少动画

```css
@media (prefers-reduced-motion: reduce) {
  .animate-page-enter,
  .animate-bubble-in,
  .animate-float,
  .animate-bar-fill,
  .typing-dot {
    animation: none !important;
  }
  .animate-stagger > * {
    animation: none !important;
    opacity: 1 !important;
  }
}
```

## 可访问性指南

### 颜色对比度

- 普通文本：至少 4.5:1
- 大文本：至少 3:1
- UI 组件：至少 3:1

### 触摸目标

- 最小尺寸：44x44px
- 间距：至少 8px

### 键盘导航

- 所有交互元素可通过 Tab 键访问
- 焦点顺序符合视觉顺序
- 支持 ESC 键关闭模态框/下拉菜单

## 响应式断点

```css
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

## 使用示例

### 卡片组件

```tsx
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/shared";

<Card variant="elevated" padding="lg">
  <CardHeader>
    <CardTitle>标题</CardTitle>
  </CardHeader>
  <CardDescription>描述内容</CardDescription>
</Card>
```

### 按钮组件

```tsx
import { Button } from "@/components/shared";

<Button variant="primary" size="md" loading={isLoading}>
  提交
</Button>
```

### 徽章组件

```tsx
import { Badge } from "@/components/shared";

<Badge variant="success" size="sm">
  已完成
</Badge>
```

## 最佳实践

1. **一致性**：始终使用设计系统中的组件和令牌
2. **可访问性**：确保所有组件符合 WCAG 标准
3. **性能**：避免过度动画，优化图片和资源
4. **响应式**：测试各种设备尺寸
5. **可维护性**：保持组件职责单一，易于扩展

## 更新日志

### v1.0.0 (2026-06-12)

- 初始设计系统发布
- 基于 Educational App 配色方案的深色主题
- 使用 Friendly SaaS 字体配对
- 实现核心组件库
- 优化主页布局和交互