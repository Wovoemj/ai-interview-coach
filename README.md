# AI 求职陪练官

简历体检 · JD 匹配 · 项目深挖 · 模拟面试 · 智能题库 · 数据分析

## 快速开始

```bash
cd ai-interview-coach
npm install

# 编辑 .env.local 配置 LLM API
# LLM_BASE_URL=https://api.openai.com/v1
# LLM_API_KEY=sk-xxx
# LLM_MODEL=gpt-4o

npm run dev
```

访问 http://localhost:3000

## 功能模块

### 简历体检
- 上传 PDF/图片/文本格式的简历
- AI 分析格式、内容、关键词、ATS 友好度
- 生成评分和具体优化建议

### JD 智能匹配 🆕
- 粘贴职位描述，AI 深度匹配简历
- 多维度匹配分析：技能、经验、关键词
- 差距分析 + 面试重点方向预测
- 一键基于 JD 定制优化简历

### 项目深挖
- 通过 GitHub 链接或 ZIP 包导入项目
- 自动提取项目结构、技术栈、README
- AI 生成架构分析、面试问题预测、话术建议

### 模拟面试（核心）
- 4 种面试风格：温柔鼓励型 / 高压挑战型 / 技术深挖型 / 限时挑战型
- SSE 流式实时对话，打字机效果
- 每轮回答实时评分
- 面试结束生成多维度评估报告

### 智能题库 🆕
- AI 按公司/岗位/难度智能出题
- 多分类：算法、系统设计、行为面试、技术基础等
- 支持筛选和管理
- 展开查看参考答案和解题思路

### 薄弱点强化
- 基于面试结果自动识别知识盲区
- 生成针对性学习计划和资源推荐
- 交互式练习题，点击揭示答案

### 数据分析看板 🆕
- 能力雷达图（多维度能力可视化）
- 技能变化趋势折线图
- 维度热力图（每次面试各维度得分）
- 薄弱项排行榜
- 不同面试风格表现对比

## 技术栈

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (暗色主题)
- SQLite (better-sqlite3)
- OpenAI SDK (兼容任意 OpenAI 格式 API)
- Lucide React 图标
- 纯 SVG 雷达图 + 趋势图

## 配置

首次使用时点击侧边栏底部的「LLM 设置」配置 API 连接信息。
