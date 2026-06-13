"use client";

import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Button,
  Badge,
  Input,
  Textarea,
  Modal,
  Spinner,
  EmptyState,
  ProgressBar,
  CircularProgress,
  Tooltip,
  Dropdown,
  DropdownItem,
  DropdownSeparator,
  SimpleTabs,
} from "@/components/shared";
import {
  FileText,
  Code2,
  MessageSquare,
  Target,
  ArrowRight,
  Briefcase,
  BookOpen,
  BarChart3,
  Plus,
  Search,
  Settings,
  User,
} from "lucide-react";

export default function DesignSystemPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [textareaValue, setTextareaValue] = useState("");
  const [progress, setProgress] = useState(65);

  const tabs = [
    {
      id: "buttons",
      label: "按钮",
      content: (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">按钮变体</h3>
            <div className="flex flex-wrap gap-4">
              <Button variant="primary">主要按钮</Button>
              <Button variant="secondary">次要按钮</Button>
              <Button variant="outline">轮廓按钮</Button>
              <Button variant="ghost">幽灵按钮</Button>
              <Button variant="danger">危险按钮</Button>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">按钮尺寸</h3>
            <div className="flex items-center gap-4">
              <Button size="sm">小按钮</Button>
              <Button size="md">中按钮</Button>
              <Button size="lg">大按钮</Button>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">按钮状态</h3>
            <div className="flex flex-wrap gap-4">
              <Button loading>加载中</Button>
              <Button disabled>禁用状态</Button>
              <Button icon={<Plus className="w-4 h-4" />}>带图标</Button>
              <Button icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
                图标在右
              </Button>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "cards",
      label: "卡片",
      content: (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">卡片变体</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card variant="default">
                <CardHeader>
                  <CardTitle>默认卡片</CardTitle>
                </CardHeader>
                <CardDescription>这是默认样式的卡片</CardDescription>
              </Card>
              
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>提升卡片</CardTitle>
                </CardHeader>
                <CardDescription>带有阴影效果的卡片</CardDescription>
              </Card>
              
              <Card variant="outlined">
                <CardHeader>
                  <CardTitle>轮廓卡片</CardTitle>
                </CardHeader>
                <CardDescription>只有边框的卡片</CardDescription>
              </Card>
              
              <Card variant="gradient">
                <CardHeader>
                  <CardTitle>渐变卡片</CardTitle>
                </CardHeader>
                <CardDescription>带有渐变背景的卡片</CardDescription>
              </Card>
              
              <Card variant="default" padding="lg">
                <CardHeader>
                  <CardTitle>大内边距</CardTitle>
                </CardHeader>
                <CardDescription>使用大内边距的卡片</CardDescription>
              </Card>
              
              <Card variant="default" hover={false}>
                <CardHeader>
                  <CardTitle>无悬停效果</CardTitle>
                </CardHeader>
                <CardDescription>禁用悬停效果的卡片</CardDescription>
              </Card>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "badges",
      label: "徽章",
      content: (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">徽章变体</h3>
            <div className="flex flex-wrap gap-4">
              <Badge variant="default">默认</Badge>
              <Badge variant="primary">主要</Badge>
              <Badge variant="secondary">次要</Badge>
              <Badge variant="success">成功</Badge>
              <Badge variant="warning">警告</Badge>
              <Badge variant="danger">危险</Badge>
              <Badge variant="outline">轮廓</Badge>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">徽章尺寸</h3>
            <div className="flex items-center gap-4">
              <Badge size="sm">小徽章</Badge>
              <Badge size="md">中徽章</Badge>
              <Badge size="lg">大徽章</Badge>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "forms",
      label: "表单",
      content: (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">输入框</h3>
            <div className="max-w-md space-y-4">
              <Input
                label="用户名"
                placeholder="请输入用户名"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              
              <Input
                label="邮箱"
                type="email"
                placeholder="请输入邮箱"
                icon={<User className="w-4 h-4" />}
                error="请输入有效的邮箱地址"
              />
              
              <Input
                label="搜索"
                placeholder="搜索..."
                icon={<Search className="w-4 h-4" />}
                iconPosition="right"
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">文本域</h3>
            <div className="max-w-md">
              <Textarea
                label="描述"
                placeholder="请输入描述..."
                value={textareaValue}
                onChange={(e) => setTextareaValue(e.target.value)}
                rows={4}
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "feedback",
      label: "反馈",
      content: (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">加载状态</h3>
            <div className="flex items-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <Spinner size="sm" />
                <span className="text-sm text-gray-400">小</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Spinner size="md" />
                <span className="text-sm text-gray-400">中</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Spinner size="lg" />
                <span className="text-sm text-gray-400">大</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">进度指示器</h3>
            <div className="space-y-6 max-w-md">
              <ProgressBar value={progress} showLabel label="上传进度" />
              <ProgressBar value={85} variant="success" showLabel label="完成进度" />
              <ProgressBar value={30} variant="warning" showLabel label="警告状态" />
              <ProgressBar value={15} variant="danger" showLabel label="危险状态" />
              <ProgressBar value={60} variant="gradient" showLabel label="渐变进度" />
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">环形进度</h3>
            <div className="flex items-center gap-8">
              <CircularProgress value={75} variant="default" />
              <CircularProgress value={90} variant="success" />
              <CircularProgress value={45} variant="warning" />
              <CircularProgress value={20} variant="danger" />
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">空状态</h3>
            <EmptyState
              icon={<FileText className="w-12 h-12" />}
              title="暂无数据"
              description="这里还没有任何内容，点击下方按钮开始创建"
              action={{
                label: "创建新项目",
                onClick: () => alert("创建新项目"),
              }}
              secondaryAction={{
                label: "了解更多",
                onClick: () => alert("了解更多"),
              }}
            />
          </div>
        </div>
      ),
    },
    {
      id: "navigation",
      label: "导航",
      content: (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">工具提示</h3>
            <div className="flex items-center gap-8">
              <Tooltip content="这是顶部提示" position="top">
                <Button variant="outline">顶部提示</Button>
              </Tooltip>
              
              <Tooltip content="这是底部提示" position="bottom">
                <Button variant="outline">底部提示</Button>
              </Tooltip>
              
              <Tooltip content="这是左侧提示" position="left">
                <Button variant="outline">左侧提示</Button>
              </Tooltip>
              
              <Tooltip content="这是右侧提示" position="right">
                <Button variant="outline">右侧提示</Button>
              </Tooltip>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">下拉菜单</h3>
            <Dropdown
              trigger={<Button variant="outline">下拉菜单</Button>}
            >
              <DropdownItem icon={<User className="w-4 h-4" />}>
                个人资料
              </DropdownItem>
              <DropdownItem icon={<Settings className="w-4 h-4" />}>
                设置
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem icon={<FileText className="w-4 h-4" />}>
                文档
              </DropdownItem>
            </Dropdown>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">标签页</h3>
            <SimpleTabs
              tabs={[
                {
                  id: "tab1",
                  label: "标签 1",
                  content: (
                    <Card>
                      <CardHeader>
                        <CardTitle>标签页 1 内容</CardTitle>
                      </CardHeader>
                      <CardDescription>这是第一个标签页的内容</CardDescription>
                    </Card>
                  ),
                },
                {
                  id: "tab2",
                  label: "标签 2",
                  content: (
                    <Card>
                      <CardHeader>
                        <CardTitle>标签页 2 内容</CardTitle>
                      </CardHeader>
                      <CardDescription>这是第二个标签页的内容</CardDescription>
                    </Card>
                  ),
                },
                {
                  id: "tab3",
                  label: "标签 3",
                  content: (
                    <Card>
                      <CardHeader>
                        <CardTitle>标签页 3 内容</CardTitle>
                      </CardHeader>
                      <CardDescription>这是第三个标签页的内容</CardDescription>
                    </Card>
                  ),
                },
              ]}
            />
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">设计系统</h1>
        <p className="text-gray-400">
          AI 求职陪练官 UI/UX Pro Max 设计系统预览
        </p>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        <Card variant="gradient" padding="lg">
          <CardHeader>
            <div className="p-2 rounded-lg bg-[#1e293b] text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-white">12</div>
          </CardHeader>
          <CardDescription>核心组件</CardDescription>
        </Card>
        
        <Card variant="gradient" padding="lg">
          <CardHeader>
            <div className="p-2 rounded-lg bg-[#1e293b] text-emerald-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-white">6</div>
          </CardHeader>
          <CardDescription>组件变体</CardDescription>
        </Card>
        
        <Card variant="gradient" padding="lg">
          <CardHeader>
            <div className="p-2 rounded-lg bg-[#1e293b] text-purple-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-white">8</div>
          </CardHeader>
          <CardDescription>颜色令牌</CardDescription>
        </Card>
        
        <Card variant="gradient" padding="lg">
          <CardHeader>
            <div className="p-2 rounded-lg bg-[#1e293b] text-amber-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-white">4</div>
          </CardHeader>
          <CardDescription>动画效果</CardDescription>
        </Card>
      </div>
      
      {/* Component Preview */}
      <Card variant="elevated" padding="lg">
        <CardHeader>
          <CardTitle>组件预览</CardTitle>
          <CardDescription>浏览所有设计系统组件</CardDescription>
        </CardHeader>
        
        <CardContent>
          <SimpleTabs tabs={tabs} defaultTab="buttons" />
        </CardContent>
      </Card>
      
      {/* Modal Preview */}
      <div className="mt-10">
        <Button onClick={() => setIsModalOpen(true)}>
          打开模态框预览
        </Button>
        
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="模态框预览"
          description="这是一个模态框示例"
        >
          <div className="space-y-4">
            <p className="text-gray-300">
              这是模态框的内容区域。你可以在这里放置任何内容。
            </p>
            
            <Input
              label="输入框"
              placeholder="在模态框中输入..."
            />
            
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                取消
              </Button>
              <Button onClick={() => setIsModalOpen(false)}>
                确认
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}