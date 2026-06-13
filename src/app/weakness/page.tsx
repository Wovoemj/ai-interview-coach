"use client";

import { useState, useEffect } from "react";
import { Target, Sparkles, ArrowLeft, Trash2, Clock } from "lucide-react";
import { WeaknessList } from "@/components/weakness/WeaknessList";
import { LearningContent } from "@/components/weakness/LearningContent";
import { PracticeQuiz } from "@/components/weakness/PracticeQuiz";
import { SpacedRepetition } from "@/components/weakness/SpacedRepetition";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import type { InterviewSession, WeaknessItem, LearningPlanItem, PracticeQuiz as QuizType } from "@/types";

// SessionStorage cache keys
const CACHE_KEY_SESSIONS = "weakness_sessions";
const CACHE_KEY_REPORTS = "weakness_reports";
const CACHE_KEY_SELECTED = "weakness_selected";

function loadCache<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveCache(key: string, value: unknown) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export default function WeaknessPage() {
  const [completedSessions, setCompletedSessions] = useState<InterviewSession[]>(() => loadCache(CACHE_KEY_SESSIONS) || []);
  const [selectedSession, setSelectedSession] = useState<number | null>(() => loadCache(CACHE_KEY_SELECTED));
  const [hasReport, setHasReport] = useState<Record<number, boolean>>(() => loadCache(CACHE_KEY_REPORTS) || {});
  const [weaknesses, setWeaknesses] = useState<WeaknessItem[]>([]);
  const [learningPlan, setLearningPlan] = useState<LearningPlanItem[]>([]);
  const [quizzes, setQuizzes] = useState<QuizType[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Persist cache
  useEffect(() => { saveCache(CACHE_KEY_SESSIONS, completedSessions); }, [completedSessions]);
  useEffect(() => { saveCache(CACHE_KEY_REPORTS, hasReport); }, [hasReport]);
  useEffect(() => { saveCache(CACHE_KEY_SELECTED, selectedSession); }, [selectedSession]);

  const fetchSessions = () => {
    fetch("/api/interview/history")
      .then((r) => r.json())
      .then((sessions: InterviewSession[]) => {
        const completed = sessions.filter((s) => s.status === "completed");
        setCompletedSessions(completed);
        // Check which sessions have weakness reports
        completed.forEach((s) => {
          fetch(`/api/weakness/${s.id}`)
            .then((r) => {
              if (r.ok) setHasReport((prev) => ({ ...prev, [s.id]: true }));
            });
        });
      });
  };

  useEffect(() => { fetchSessions(); }, []);

  const loadReport = async (sessionId: number, skipCache = false) => {
    setSelectedSession(sessionId);
    // Try cache first
    if (!skipCache) {
      const cacheKey = `weakness_report_${sessionId}`;
      const cached = loadCache<{
        weaknesses: WeaknessItem[];
        learning_plan: LearningPlanItem[];
        practice_quizzes: QuizType[];
      }>(cacheKey);
      if (cached) {
        setWeaknesses(cached.weaknesses || []);
        setLearningPlan(cached.learning_plan || []);
        setQuizzes(cached.practice_quizzes || []);
        return;
      }
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/weakness/${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        const w = typeof data.weaknesses === "string" ? JSON.parse(data.weaknesses) : data.weaknesses || [];
        const l = typeof data.learning_plan === "string" ? JSON.parse(data.learning_plan) : data.learning_plan || [];
        const q = typeof data.practice_quizzes === "string" ? JSON.parse(data.practice_quizzes) : data.practice_quizzes || [];
        setWeaknesses(w);
        setLearningPlan(l);
        setQuizzes(q);
        saveCache(`weakness_report_${sessionId}`, { weaknesses: w, learning_plan: l, practice_quizzes: q });
      } else {
        setWeaknesses([]);
        setLearningPlan([]);
        setQuizzes([]);
      }
    } catch {
      setWeaknesses([]);
      setLearningPlan([]);
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  // Restore selected session report from cache on mount
  useEffect(() => {
    if (selectedSession && weaknesses.length === 0 && !loading) {
      loadReport(selectedSession);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleGenerate = async () => {
    if (!selectedSession) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/weakness/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: selectedSession }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      const w = data.weaknesses || [];
      const l = data.learning_plan || [];
      const q = data.practice_quizzes || [];
      setWeaknesses(w);
      setLearningPlan(l);
      setQuizzes(q);
      setHasReport((prev) => ({ ...prev, [selectedSession]: true }));
      saveCache(`weakness_report_${selectedSession}`, { weaknesses: w, learning_plan: l, practice_quizzes: q });
      toast.success("薄弱点分析完成");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "生成失败";
      toast.error(`薄弱点分析失败: ${msg}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch("/api/weakness/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: deleteTarget }),
      });
      setHasReport((prev) => ({ ...prev, [deleteTarget]: false }));
      try { sessionStorage.removeItem(`weakness_report_${deleteTarget}`); } catch {}
      if (selectedSession === deleteTarget) {
        setSelectedSession(null);
        setWeaknesses([]);
        setLearningPlan([]);
        setQuizzes([]);
      }
      toast.success("已删除");
    } catch {
      toast.error("删除失败");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-page-enter relative">
      {/* 背景装饰 */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-gradient-to-br from-orange-500/8 to-red-500/8 rounded-full blur-3xl -z-10 pointer-events-none" />

      <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-orange-200 bg-clip-text text-transparent mb-1">弱点强化</h1>
      <p className="text-sm text-gray-400 mb-8">根据模拟面试结果，自动识别薄弱点并生成学习计划</p>

      {completedSessions.length === 0 ? (
        <EmptyState
          icon={<Target className="w-full h-full" />}
          title="暂无已完成的面试"
          description="请先完成一场模拟面试，才能分析薄弱点"
        />
      ) : !selectedSession ? (
          <div className="space-y-3">
          <p className="text-sm text-gray-400">选择一场已结束的面试：</p>
          {completedSessions.map((s) => (
            <div key={s.id} className="glass-card rounded-xl p-4 hover:border-orange-500/20 hover:shadow-lg hover:shadow-orange-500/5 transition-all duration-300 hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => loadReport(s.id)}
                  className="flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{s.role}</span>
                    <span className="text-xs text-gray-500">{formatDate(s.started_at)}</span>
                    {hasReport[s.id] && (
                      <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">已分析</span>
                    )}
                  </div>
                  {s.total_score !== null && (
                    <div className="text-xs text-gray-500 mt-1">得分: {s.total_score}</div>
                  )}
                </button>
                {hasReport[s.id] && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteTarget(s.id); }}
                    className="p-1.5 text-gray-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setSelectedSession(null); setWeaknesses([]); setLearningPlan([]); setQuizzes([]); }}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            {weaknesses.length === 0 && !loading && (
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                {generating ? "分析中..." : "生成薄弱点分析"}
              </button>
            )}
          </div>

          {loading && <LoadingSpinner text="加载报告..." />}
          {generating && <LoadingSpinner text="AI 正在分析薄弱点..." />}

          {!loading && !generating && (
            <div className="space-y-6">
              <WeaknessList weaknesses={weaknesses} />
              <LearningContent plan={learningPlan} />
              <PracticeQuiz quizzes={quizzes} />

              {/* Spaced Repetition Section */}
              <div className="glass-card rounded-xl p-5 hover:border-white/15 transition-all duration-300">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-1.5 rounded-lg bg-cyan-500/15">
                    <Clock className="w-4 h-4 text-cyan-400" />
                  </div>
                  <h3 className="text-sm font-medium text-white">间隔重复复习</h3>
                </div>
                <SpacedRepetition />
              </div>
              {weaknesses.length === 0 && learningPlan.length === 0 && quizzes.length === 0 && (
                <EmptyState
                  icon={<Target className="w-full h-full" />}
                  title="暂无数据"
                  description="点击上方按钮生成薄弱点分析"
                />
              )}
            </div>
          )}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="删除分析报告"
          message="确认删除这份薄弱点分析报告？此操作不可撤销。"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
