"use client";

import { useState } from "react";
import { Brain, Target, Lightbulb, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";

interface DeepCoachProps {
  result: {
    star_analysis: {
      situation: { present: boolean; quality: string; suggestion: string };
      task: { present: boolean; quality: string; suggestion: string };
      action: { present: boolean; quality: string; suggestion: string };
      result: { present: boolean; quality: string; suggestion: string };
    };
    confidence_score: number;
    speaking_pace: string;
    structure_score: number;
    improved_answer: string;
    answer_template: string;
    key_points_hit: string[];
    key_points_missed: string[];
    one_line_feedback: string;
  };
}

export function DeepCoachPanel({ result }: DeepCoachProps) {
  const [showTemplate, setShowTemplate] = useState(false);
  const [showImproved, setShowImproved] = useState(false);
  const [copied, setCopied] = useState<"template" | "improved" | null>(null);

  const star = result.star_analysis;
  const starItems = [
    { key: "S", label: "Situation", cn: "情境", data: star.situation, color: "text-blue-400" },
    { key: "T", label: "Task", cn: "任务", data: star.task, color: "text-purple-400" },
    { key: "A", label: "Action", cn: "行动", data: star.action, color: "text-green-400" },
    { key: "R", label: "Result", cn: "结果", data: star.result, color: "text-amber-400" },
  ];

  const handleCopy = async (text: string, type: "template" | "improved") => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4 space-y-4 animate-page-enter">
      {/* Header + Core Metrics */}
      <div className="flex items-center gap-3 flex-wrap">
        <Brain className="w-5 h-5 text-purple-400" />
        <span className="text-sm font-medium text-white">深度分析</span>
        <div className="flex items-center gap-2 ml-auto">
          <div className="text-center px-3 py-1 bg-[#0d1117] rounded-lg">
            <div className={`text-lg font-bold ${result.confidence_score >= 70 ? "text-green-400" : result.confidence_score >= 50 ? "text-yellow-400" : "text-red-400"}`}>
              {result.confidence_score}
            </div>
            <div className="text-[9px] text-gray-500">自信度</div>
          </div>
          <div className="text-center px-3 py-1 bg-[#0d1117] rounded-lg">
            <div className={`text-lg font-bold ${result.structure_score >= 70 ? "text-green-400" : result.structure_score >= 50 ? "text-yellow-400" : "text-red-400"}`}>
              {result.structure_score}
            </div>
            <div className="text-[9px] text-gray-500">结构化</div>
          </div>
        </div>
      </div>

      {/* One-line feedback */}
      <div className="text-sm text-indigo-400 bg-indigo-500/10 rounded-lg px-3 py-2">
        💡 {result.one_line_feedback}
      </div>

      {/* STAR Analysis */}
      <div>
        <div className="text-xs text-gray-400 mb-2 flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5" />
          STAR 方法分析
        </div>
        <div className="grid grid-cols-4 gap-2">
          {starItems.map((item) => (
            <div
              key={item.key}
              className={`rounded-lg p-2.5 text-center border transition-all ${
                item.data.present
                  ? "bg-[#0d1117] border-[#1e293b]"
                  : "bg-red-500/5 border-red-500/20"
              }`}
            >
              <div className={`text-2xl font-bold ${item.color}`}>{item.key}</div>
              <div className="text-[10px] text-gray-500">{item.cn}</div>
              <div className={`text-[10px] mt-1 ${
                item.data.quality === "好" ? "text-green-400" : item.data.quality === "一般" ? "text-yellow-400" : "text-red-400"
              }`}>
                {item.data.present ? item.data.quality : "缺失"}
              </div>
            </div>
          ))}
        </div>
        {/* STAR details */}
        <div className="mt-2 space-y-1">
          {starItems.filter((s) => !s.data.present || s.data.quality === "差").map((item) => (
            <div key={item.key} className="text-xs text-gray-500 flex items-start gap-1.5">
              <span className={item.color}>{item.key}</span>
              <span>{item.data.suggestion}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Key Points */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#0d1117] rounded-lg p-3">
          <div className="text-[10px] text-green-400 mb-1.5">✓ 命中要点</div>
          <div className="space-y-1">
            {result.key_points_hit.map((p, i) => (
              <div key={i} className="text-xs text-gray-400">• {p}</div>
            ))}
            {result.key_points_hit.length === 0 && (
              <div className="text-xs text-gray-600">暂无</div>
            )}
          </div>
        </div>
        <div className="bg-[#0d1117] rounded-lg p-3">
          <div className="text-[10px] text-red-400 mb-1.5">✗ 遗漏要点</div>
          <div className="space-y-1">
            {result.key_points_missed.map((p, i) => (
              <div key={i} className="text-xs text-gray-400">• {p}</div>
            ))}
            {result.key_points_missed.length === 0 && (
              <div className="text-xs text-gray-600">全部覆盖 🎉</div>
            )}
          </div>
        </div>
      </div>

      {/* Speaking pace */}
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <span>语速评估: <span className="text-gray-300">{result.speaking_pace}</span></span>
      </div>

      {/* Improved Answer */}
      <div>
        <button
          onClick={() => setShowImproved(!showImproved)}
          className="flex items-center justify-between w-full text-xs text-gray-400 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            改进版本
          </span>
          {showImproved ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {showImproved && (
          <div className="mt-2 bg-[#0d1117] rounded-lg p-3 relative">
            <button
              onClick={() => handleCopy(result.improved_answer, "improved")}
              className="absolute top-2 right-2 p-1 rounded text-gray-500 hover:text-white transition-colors"
            >
              {copied === "improved" ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <p className="text-xs text-gray-300 leading-relaxed pr-6 whitespace-pre-wrap">{result.improved_answer}</p>
          </div>
        )}
      </div>

      {/* Answer Template */}
      <div>
        <button
          onClick={() => setShowTemplate(!showTemplate)}
          className="flex items-center justify-between w-full text-xs text-gray-400 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-cyan-400" />
            标准回答模板
          </span>
          {showTemplate ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {showTemplate && (
          <div className="mt-2 bg-[#0d1117] rounded-lg p-3 relative">
            <button
              onClick={() => handleCopy(result.answer_template, "template")}
              className="absolute top-2 right-2 p-1 rounded text-gray-500 hover:text-white transition-colors"
            >
              {copied === "template" ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <p className="text-xs text-gray-300 leading-relaxed pr-6 whitespace-pre-wrap">{result.answer_template}</p>
          </div>
        )}
      </div>
    </div>
  );
}
