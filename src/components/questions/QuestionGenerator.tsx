"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

interface QuestionGeneratorProps {
  onGenerate: (params: {
    company: string;
    role: string;
    category: string;
    difficulty: string;
    count: number;
  }) => void;
  loading: boolean;
}

const CATEGORIES = ["算法", "系统设计", "行为面试", "技术基础", "项目经验", "数据库", "网络", "前端", "后端", "综合"];
const DIFFICULTIES = [
  { value: "easy", label: "简单", color: "text-green-400" },
  { value: "medium", label: "中等", color: "text-yellow-400" },
  { value: "hard", label: "困难", color: "text-red-400" },
];

export function QuestionGenerator({ onGenerate, loading }: QuestionGeneratorProps) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState(5);

  const handleGenerate = () => {
    onGenerate({ company, role, category, difficulty, count });
  };

  return (
    <div className="space-y-4">
      {/* Company */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">目标公司（可选）</label>
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="如：字节跳动、阿里巴巴、腾讯..."
          className="w-full bg-[#0d1117] border border-[#1e293b] rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Role */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">目标岗位</label>
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="如：前端工程师、后端工程师、全栈工程师..."
          className="w-full bg-[#0d1117] border border-[#1e293b] rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">题目分类</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(category === cat ? "" : cat)}
              className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                category === cat
                  ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/50"
                  : "bg-[#0d1117] text-gray-400 border border-[#1e293b] hover:border-[#334155]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">难度</label>
        <div className="flex gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.value}
              onClick={() => setDifficulty(d.value)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                difficulty === d.value
                  ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/50"
                  : "bg-[#0d1117] text-gray-400 border border-[#1e293b] hover:border-[#334155]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">生成数量: {count} 道</label>
        <input
          type="range"
          min={1}
          max={20}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="w-full accent-indigo-500"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>1</span>
          <span>10</span>
          <span>20</span>
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg px-4 py-3 text-sm font-medium transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            AI 生成中...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            AI 智能出题
          </>
        )}
      </button>
    </div>
  );
}
