"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Code2,
  MessageSquare,
  Target,
  Settings,
  LayoutDashboard,
  TrendingUp,
  Menu,
  X,
  Briefcase,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

const navItems = [
  { href: "/", label: "仪表盘", icon: LayoutDashboard },
  { href: "/resume", label: "简历体检", icon: FileText },
  { href: "/jd", label: "JD 匹配", icon: Briefcase, badge: "新" },
  { href: "/project", label: "项目深挖", icon: Code2 },
  { href: "/interview", label: "模拟面试", icon: MessageSquare, badge: "核心" },
  { href: "/questions", label: "智能题库", icon: BookOpen, badge: "新" },
  { href: "/weakness", label: "弱点强化", icon: Target },
  { href: "/progress", label: "数据分析", icon: TrendingUp },
];

export function Sidebar({ onOpenConfig }: { onOpenConfig?: () => void }) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsMobileOpen(false);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2.5 bg-[#111827]/90 backdrop-blur-xl border border-white/10 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-200 shadow-lg shadow-black/20"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {isMobile && isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "h-full sidebar-glass border-r border-white/8 flex flex-col shrink-0 transition-all duration-300 z-40",
          isMobile
            ? cn(
                "fixed top-0 left-0 w-64",
                isMobileOpen ? "translate-x-0" : "-translate-x-full"
              )
            : "w-[260px]"
        )}
      >
        {/* Logo Section */}
        <div className="px-5 py-6 border-b border-white/8 relative overflow-hidden">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/8 via-purple-500/5 to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <span className="text-white font-bold text-sm">AI</span>
                </div>
                {/* Subtle pulse ring */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-30 animate-ping" style={{ animationDuration: '3s' }} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">求职陪练官</h1>
              </div>
            </div>
            <p className="text-xs text-gray-500 flex items-center gap-1.5 ml-[52px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
              智能面试准备
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative group",
                  isActive
                    ? "bg-gradient-to-r from-indigo-500/15 to-purple-500/10 text-indigo-300"
                    : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                )}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-gradient-to-b from-indigo-400 to-purple-400 rounded-r-full shadow-sm shadow-indigo-400/50" />
                )}
                
                <div className={cn(
                  "p-1.5 rounded-lg transition-all duration-200",
                  isActive ? "bg-indigo-500/20 text-indigo-300" : "text-gray-500 group-hover:text-gray-300 group-hover:bg-white/5"
                )}>
                  <item.icon className="w-4 h-4" />
                </div>
                
                <span className="flex-1">{item.label}</span>
                
                {item.badge && (
                  <span className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-medium",
                    item.badge === "核心"
                      ? "bg-indigo-500/25 text-indigo-300 border border-indigo-500/30"
                      : "bg-purple-500/15 text-purple-300 border border-purple-500/20"
                  )}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Settings */}
        <div className="px-3 py-4 border-t border-white/8">
          <button
            onClick={() => onOpenConfig?.()}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-gray-200 hover:bg-white/5 w-full transition-all duration-200 group"
          >
            <div className="p-1.5 rounded-lg text-gray-500 group-hover:text-gray-300 group-hover:bg-white/5 transition-all duration-200">
              <Settings className="w-4 h-4" />
            </div>
            <span>LLM 设置</span>
          </button>
        </div>
      </aside>
    </>
  );
}
