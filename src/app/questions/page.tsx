"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeft, BookOpen, Plus, Filter, Sparkles, Brain } from "lucide-react";
import { toast } from "react-hot-toast";
import { QuestionGenerator } from "@/components/questions/QuestionGenerator";
import { QuestionCard } from "@/components/questions/QuestionCard";
import { AdaptiveQuiz } from "@/components/questions/AdaptiveQuiz";
import type { Question } from "@/types";

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showGenerator, setShowGenerator] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adaptiveMode, setAdaptiveMode] = useState(false);
  const [adaptiveQuestions, setAdaptiveQuestions] = useState<any[]>([]);
  const [adaptiveStrategy, setAdaptiveStrategy] = useState("");
  const [adaptiveLoading, setAdaptiveLoading] = useState(false);
  const [filterCompany, setFilterCompany] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchQuestions = async () => {
      try {
        const params = new URLSearchParams();
        if (filterCompany) params.set("company", filterCompany);
        if (filterCategory) params.set("category", filterCategory);
        if (filterDifficulty) params.set("difficulty", filterDifficulty);
        const res = await fetch(`/api/questions/list?${params}`, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data)) setQuestions(data);
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    };

    fetchQuestions();
    return () => controller.abort();
  }, [filterCompany, filterCategory, filterDifficulty]);

  const handleGenerate = async (genParams: {
    company: string;
    role: string;
    category: string;
    difficulty: string;
    count: number;
  }) => {
    setLoading(true);
    try {
      const res = await fetch("/api/questions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(genParams),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "生成失败");
      }
      const newQuestions = await res.json();
      setQuestions((prev) => [...newQuestions, ...prev]);
      setShowGenerator(false);
      toast.success(`成功生成 ${newQuestions.length} 道题目！`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "生成失败");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
      if (res.ok) {
        setQuestions((prev) => prev.filter((q) => q.id !== id));
        toast.success("已删除");
      }
    } catch { /* ignore */ }
  };

  const handleAdaptive = async () => {
    setAdaptiveLoading(true);
    try {
      const res = await fetch("/api/questions/adaptive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "", count: 3 }),
      });
      if (!res.ok) throw new Error("生成失败");
      const data = await res.json();
      setAdaptiveQuestions(data.questions || []);
      setAdaptiveStrategy(data.strategy || "");
      setAdaptiveMode(true);
      toast.success(`自适应出题完成！策略: ${data.strategy || "智能推荐"}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "生成失败");
    } finally {
      setAdaptiveLoading(false);
    }
  };

  // Adaptive mode view
  if (adaptiveMode) {
    return (
      <div className="p-4 md:p-8 max-w-2xl mx-auto animate-page-enter">
        <button
          onClick={() => { setAdaptiveMode(false); setAdaptiveQuestions([]); }}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回题库
        </button>

        <div className="bg-[#111827] rounded-xl p-6 border border-[#1e293b]">
          <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-400" />
            自适应练习
          </h2>
          <p className="text-sm text-gray-400 mb-6">AI 根据你的薄弱点智能出题，越练越精准</p>
          <AdaptiveQuiz
            questions={adaptiveQuestions}
            strategy={adaptiveStrategy}
            loading={adaptiveLoading}
            onGenerate={handleAdaptive}
          />
        </div>
      </div>
    );
  }

  // Unique filter values
  const companies = [...new Set(questions.map((q) => q.company).filter(Boolean))];
  const categories = [...new Set(questions.map((q) => q.category).filter(Boolean))];

  // Generator view
  if (showGenerator) {
    return (
      <div className="p-4 md:p-8 max-w-2xl mx-auto animate-page-enter">
        <button
          onClick={() => setShowGenerator(false)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回题库
        </button>

        <div className="bg-[#111827] rounded-xl p-6 border border-[#1e293b]">
          <h2 className="text-lg font-bold text-white mb-1">AI 智能出题</h2>
          <p className="text-sm text-gray-400 mb-6">设置条件，AI 为你生成针对性面试题</p>
          <QuestionGenerator onGenerate={handleGenerate} loading={loading} />
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-page-enter">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">智能题库</h1>
          <p className="text-sm text-gray-400 mt-1">
            AI 生成的面试真题，按公司 / 岗位 / 分类组织
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleAdaptive}
            disabled={adaptiveLoading}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <Brain className="w-4 h-4" />
            {adaptiveLoading ? "生成中..." : "自适应练习"}
          </button>
          <button
            onClick={() => setShowGenerator(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            AI 出题
          </button>
        </div>
      </div>

      {/* Filters */}
      {questions.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Filter className="w-3.5 h-3.5" />
            筛选:
          </div>
          <select
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
            className="bg-[#0d1117] border border-[#1e293b] rounded-lg px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="">全部公司</option>
            {companies.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-[#0d1117] border border-[#1e293b] rounded-lg px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="">全部分类</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="bg-[#0d1117] border border-[#1e293b] rounded-lg px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="">全部难度</option>
            <option value="easy">简单</option>
            <option value="medium">中等</option>
            <option value="hard">困难</option>
          </select>
          {(filterCompany || filterCategory || filterDifficulty) && (
            <button
              onClick={() => { setFilterCompany(""); setFilterCategory(""); setFilterDifficulty(""); }}
              className="text-xs text-gray-500 hover:text-white transition-colors"
            >
              清除筛选
            </button>
          )}
        </div>
      )}

      {/* Questions */}
      {questions.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-400 mb-2">题库为空</h3>
          <p className="text-sm text-gray-500 mb-6">点击「AI 出题」开始生成面试题</p>
          <button
            onClick={() => setShowGenerator(true)}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            开始出题
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-gray-500 mb-2">共 {questions.length} 道题目</div>
          {questions.map((q) => (
            <QuestionCard key={q.id} question={q} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
