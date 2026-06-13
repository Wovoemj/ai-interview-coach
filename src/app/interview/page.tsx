"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, MessageSquare, Clock, Award, Trash2 } from "lucide-react";
import { SessionSetup } from "@/components/interview/SessionSetup";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { formatDate, scoreColor } from "@/lib/utils";
import toast from "react-hot-toast";
import type { InterviewSession } from "@/types";

const styleLabels: Record<string, string> = {
  gentle: "温柔型",
  pressure: "压力型",
  technical: "技术型",
  timed: "限时型",
};

export default function InterviewPage() {
  const [showSetup, setShowSetup] = useState(false);
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/interview/history")
      .then((r) => r.json())
      .then((d) => setSessions(Array.isArray(d) ? d : []));
  }, []);

  const handleStart = (sessionId: number, config?: { voiceMode?: boolean; coachMode?: boolean }) => {
    if (config) {
      sessionStorage.setItem(`interview_config_${sessionId}`, JSON.stringify(config));
    }
    window.location.href = `/interview/${sessionId}`;
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/interview/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("删除失败");
      setSessions((prev) => prev.filter((s) => s.id !== deleteId));
      toast.success("已删除");
    } catch {
      toast.error("删除失败");
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto animate-page-enter relative">
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/8 to-purple-500/8 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">模拟面试</h1>
          <p className="text-sm text-gray-400 mt-1">AI面试官实时提问、打分、生成评估报告</p>
        </div>
        <button
          onClick={() => setShowSetup(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          新建面试
        </button>
      </div>

      {showSetup && (
        <div className="mb-8 bg-[#111827] border border-[#1e293b] rounded-xl p-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3">
              <SessionSetup onStart={handleStart} />
            </div>
            <div className="lg:col-span-2">
              <div className="bg-[#0d1117] border border-[#1e293b] rounded-xl p-5">
                <h3 className="text-sm font-medium text-gray-300 mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 bg-indigo-500/20 rounded flex items-center justify-center">
                    <span className="text-xs text-indigo-400">💡</span>
                  </span>
                  面试技巧
                </h3>
                <ul className="space-y-3 text-xs text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    <span>准备STAR法则：情境、任务、行动、结果</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    <span>回答时先说结论，再展开细节</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    <span>用数据量化成果：提升了XX%、节省了XX时间</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    <span>遇到不会的问题，展示思考过程</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    <span>提前了解公司业务和技术栈</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {sessions.length === 0 && !showSetup ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
            <MessageSquare className="w-10 h-10 text-indigo-400" />
          </div>
          <p className="text-gray-300 text-lg mb-2">还没有面试记录</p>
          <p className="text-gray-500 text-sm mb-6">开始你的第一场模拟面试，AI 面试官将为你打分并生成评估报告</p>
          <button
            onClick={() => setShowSetup(true)}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5"
          >
            开始第一场面试
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="glass-card rounded-xl p-4 hover:border-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Link href={`/interview/${s.id}`} className="block">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{s.role}</span>
                        <span className="text-xs px-2 py-0.5 bg-[#1e293b] text-gray-400 rounded-full">
                          {styleLabels[s.style] || s.style}
                        </span>
                        {s.language === "en" && (
                          <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full">EN</span>
                        )}
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            s.status === "completed"
                              ? "bg-green-500/20 text-green-400"
                              : "bg-yellow-500/20 text-yellow-400"
                          }`}
                        >
                          {s.status === "completed" ? "已完成" : "进行中"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(s.started_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {s.total_score !== null && (
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-gray-500" />
                        <span className={`text-lg font-bold ${scoreColor(s.total_score)}`}>
                          {s.total_score}
                        </span>
                      </div>
                    )}
                    <button
                      onClick={(e) => { e.preventDefault(); setDeleteId(s.id); }}
                      className="p-1.5 text-gray-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}

      {deleteId && (
        <ConfirmDialog
          title="删除面试记录"
          message="确认删除这场面试的所有记录？此操作不可撤销。"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
