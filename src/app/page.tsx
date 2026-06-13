"use client";

import Link from "next/link";
import { FileText, Code2, MessageSquare, Target, ArrowRight, Briefcase, BookOpen, BarChart3, Sparkles, Zap, Star, ChevronRight } from "lucide-react";
import { useEffect, useState, useRef, useCallback } from "react";
import { Badge, Skeleton } from "@/components/shared";

/* ========== Animated Counter Component ========== */
function AnimatedNumber({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [value, duration]);

  return <span>{display}</span>;
}

/* ========== Module Definitions ========== */
const modules = [
  {
    href: "/resume",
    title: "简历体检",
    desc: "上传简历，AI帮你找问题，生成优化建议",
    icon: FileText,
    gradient: "from-blue-500/20 via-cyan-500/10 to-transparent",
    iconBg: "bg-blue-500/15",
    iconColor: "text-blue-400",
    hoverBorder: "hover:border-blue-500/30",
    hoverShadow: "hover:shadow-blue-500/15",
    accentColor: "blue",
  },
  {
    href: "/jd",
    title: "JD 智能匹配",
    desc: "粘贴职位描述，AI深度匹配简历，定制优化",
    icon: Briefcase,
    gradient: "from-purple-500/20 via-pink-500/10 to-transparent",
    iconBg: "bg-purple-500/15",
    iconColor: "text-purple-400",
    hoverBorder: "hover:border-purple-500/30",
    hoverShadow: "hover:shadow-purple-500/15",
    badge: "新功能",
    accentColor: "purple",
  },
  {
    href: "/project",
    title: "项目深挖",
    desc: "上传代码或GitHub链接，梳理架构、提炼亮点",
    icon: Code2,
    gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    iconBg: "bg-emerald-500/15",
    iconColor: "text-emerald-400",
    hoverBorder: "hover:border-emerald-500/30",
    hoverShadow: "hover:shadow-emerald-500/15",
    accentColor: "emerald",
  },
  {
    href: "/interview",
    title: "模拟面试",
    desc: "AI扮演面试官，实时打分，生成评估报告",
    icon: MessageSquare,
    gradient: "from-indigo-500/20 via-violet-500/10 to-transparent",
    iconBg: "bg-indigo-500/15",
    iconColor: "text-indigo-400",
    hoverBorder: "hover:border-indigo-500/30",
    hoverShadow: "hover:shadow-indigo-500/15",
    badge: "核心功能",
    accentColor: "indigo",
  },
  {
    href: "/questions",
    title: "智能题库",
    desc: "AI按公司岗位出题，分类管理，随时练习",
    icon: BookOpen,
    gradient: "from-cyan-500/20 via-sky-500/10 to-transparent",
    iconBg: "bg-cyan-500/15",
    iconColor: "text-cyan-400",
    hoverBorder: "hover:border-cyan-500/30",
    hoverShadow: "hover:shadow-cyan-500/15",
    badge: "新功能",
    accentColor: "cyan",
  },
  {
    href: "/weakness",
    title: "弱点强化",
    desc: "根据面试结果，自动识别薄弱点并推荐学习内容",
    icon: Target,
    gradient: "from-orange-500/20 via-amber-500/10 to-transparent",
    iconBg: "bg-orange-500/15",
    iconColor: "text-orange-400",
    hoverBorder: "hover:border-orange-500/30",
    hoverShadow: "hover:shadow-orange-500/15",
    accentColor: "orange",
  },
  {
    href: "/progress",
    title: "数据分析",
    desc: "雷达图、趋势图、热力图，全方位追踪成长",
    icon: BarChart3,
    gradient: "from-rose-500/20 via-pink-500/10 to-transparent",
    iconBg: "bg-rose-500/15",
    iconColor: "text-rose-400",
    hoverBorder: "hover:border-rose-500/30",
    hoverShadow: "hover:shadow-rose-500/15",
    accentColor: "rose",
  },
];

const featureTags = [
  { label: "简历体检", color: "blue" },
  { label: "JD 匹配", color: "purple" },
  { label: "项目深挖", color: "emerald" },
  { label: "模拟面试", color: "indigo" },
  { label: "智能题库", color: "cyan" },
  { label: "数据分析", color: "rose" },
];

/* ========== Dashboard Component ========== */
export default function Dashboard() {
  const [stats, setStats] = useState({ resumes: 0, projects: 0, interviews: 0, avgScore: 0, questions: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = useCallback(() => {
    Promise.all([
      fetch("/api/resume/list").then((r) => r.json()),
      fetch("/api/project/list").then((r) => r.json()),
      fetch("/api/interview/history").then((r) => r.json()),
      fetch("/api/questions/list").then((r) => r.json()),
    ]).then(([resumes, projects, interviews, questions]) => {
      const arr = Array.isArray(interviews) ? interviews : [];
      const completed = arr.filter((s: { status: string; total_score: number | null }) => s.status === "completed" && s.total_score !== null);
      const avg = completed.length > 0
        ? Math.round(completed.reduce((sum: number, s: { total_score: number }) => sum + s.total_score, 0) / completed.length)
        : 0;
      setStats({
        resumes: Array.isArray(resumes) ? resumes.length : 0,
        projects: Array.isArray(projects) ? projects.length : 0,
        interviews: Array.isArray(interviews) ? interviews.length : 0,
        avgScore: avg,
        questions: Array.isArray(questions) ? questions.length : 0,
      });
      setIsLoading(false);
    }).catch(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadStats();
    window.addEventListener("focus", loadStats);
    return () => window.removeEventListener("focus", loadStats);
  }, [loadStats]);

  const statItems = [
    { label: "已上传简历", value: stats.resumes, icon: FileText, color: "text-blue-400", bg: "bg-blue-500/15", glow: "group-hover:shadow-blue-500/10" },
    { label: "已导入项目", value: stats.projects, icon: Code2, color: "text-emerald-400", bg: "bg-emerald-500/15", glow: "group-hover:shadow-emerald-500/10" },
    { label: "面试场次", value: stats.interviews, icon: MessageSquare, color: "text-purple-400", bg: "bg-purple-500/15", glow: "group-hover:shadow-purple-500/10" },
    { label: "题库数量", value: stats.questions, icon: BookOpen, color: "text-cyan-400", bg: "bg-cyan-500/15", glow: "group-hover:shadow-cyan-500/10" },
    { label: "平均分数", value: stats.avgScore || 0, icon: BarChart3, color: "text-amber-400", bg: "bg-amber-500/15", glow: "group-hover:shadow-amber-500/10", suffix: stats.avgScore ? "" : "-" },
  ];

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto animate-page-enter relative overflow-hidden min-h-screen">
      {/* ========== Background Decorations ========== */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/8 via-purple-500/5 to-transparent rounded-full blur-[100px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-cyan-500/6 via-blue-500/4 to-transparent rounded-full blur-[80px] -z-10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-500/3 via-purple-500/2 to-pink-500/3 rounded-full blur-[120px] -z-10 pointer-events-none" />

      {/* ========== Hero Section ========== */}
      <div className="mb-14">
        <div className="flex items-start gap-5 mb-7">
          {/* AI Logo with enhanced effects */}
          <div className="relative shrink-0">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all duration-500 hover:scale-105">
              <span className="text-white font-bold text-xl tracking-tight">AI</span>
            </div>
            {/* Decorative ring */}
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-pink-500/20 blur-sm -z-10" />
          </div>
          
          <div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-indigo-100 to-purple-200 bg-clip-text text-transparent leading-tight mb-2">
              AI 求职陪练官
            </h1>
            <p className="text-gray-400 text-base flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              智能面试准备，助你拿下心仪 Offer
            </p>
          </div>
        </div>
        
        {/* Feature Tags */}
        <div className="flex flex-wrap gap-2.5 mt-5">
          {featureTags.map((tag) => (
            <span
              key={tag.label}
              className={`px-4 py-2 text-xs font-medium bg-${tag.color}-500/10 text-${tag.color}-300 rounded-full border border-${tag.color}-500/20 hover:bg-${tag.color}-500/20 hover:border-${tag.color}-500/30 transition-all duration-300 cursor-default backdrop-blur-sm`}
            >
              {tag.label}
            </span>
          ))}
        </div>
      </div>

      {/* ========== Stats Cards ========== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5 mb-14">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
              <div className="h-10 w-10 bg-white/5 rounded-xl mb-4" />
              <div className="h-8 bg-white/5 rounded-lg w-1/2 mb-3" />
              <div className="h-3 bg-white/5 rounded w-2/3" />
            </div>
          ))
        ) : (
          statItems.map((s, idx) => (
            <div
              key={s.label}
              className="group glass-card rounded-2xl p-5 hover:bg-white/[0.06] hover:border-white/12 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 card-interactive"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="text-3xl font-bold text-white mb-1 number-animate" style={{ animationDelay: `${idx * 100}ms` }}>
                {s.suffix !== undefined ? (s.value || s.suffix) : <AnimatedNumber value={s.value} />}
              </div>
              <div className="text-sm text-gray-400 font-medium">{s.label}</div>
            </div>
          ))
        )}
      </div>

      {/* ========== Section Header ========== */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            功能模块
          </h2>
          <p className="text-sm text-gray-500 mt-1">选择一个模块开始你的求职准备</p>
        </div>
      </div>

      {/* ========== Module Cards ========== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-stagger">
        {modules.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="block group"
          >
            <div className={`relative glass-card rounded-2xl p-6 overflow-hidden ${m.hoverBorder} hover:shadow-xl ${m.hoverShadow} transition-all duration-300 hover:-translate-y-1 card-interactive h-full`}>
              {/* Background gradient glow */}
              <div className={`absolute inset-0 bg-gradient-to-br ${m.gradient} opacity-40 group-hover:opacity-100 transition-opacity duration-500`} />
              
              {/* Decorative corner blob */}
              <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${m.gradient} rounded-full blur-3xl opacity-0 group-hover:opacity-60 transition-opacity duration-700`} />
              
              <div className="relative z-10">
                {/* Icon + Badge Row */}
                <div className="flex items-center justify-between mb-5">
                  <div className={`p-3 rounded-xl ${m.iconBg} ${m.iconColor} group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg`}>
                    <m.icon className="w-6 h-6" />
                  </div>
                  {m.badge && (
                    <Badge
                      variant={m.badge === "核心功能" ? "primary" : "default"}
                      size="sm"
                    >
                      {m.badge}
                    </Badge>
                  )}
                </div>
                
                {/* Title */}
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-white transition-colors">
                  {m.title}
                </h3>
                
                {/* Description */}
                <p className="text-sm text-gray-400 leading-relaxed mb-6">
                  {m.desc}
                </p>
                
                {/* CTA */}
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500 group-hover:text-indigo-400 transition-all duration-200">
                  <span>开始使用</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* ========== Footer Tip ========== */}
      <div className="mt-16 text-center">
        <p className="text-xs text-gray-600 flex items-center justify-center gap-2">
          <Star className="w-3 h-3 text-amber-500/50" />
          上传简历和项目后，AI 将为你提供个性化的面试准备方案
        </p>
      </div>
    </div>
  );
}
