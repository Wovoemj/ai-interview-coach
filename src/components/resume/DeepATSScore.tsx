"use client";

import { useState } from "react";
import { CheckCircle, XCircle, AlertTriangle, Zap, TrendingUp, Award, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";

interface DeepATSScoreProps {
  result: {
    industry: string;
    seniority_level: string;
    ats_score: number;
    pass_probability: number;
    keyword_coverage: number;
    format_score: number;
    content_quality: number;
    sections_found: string[];
    sections_missing: string[];
    keyword_hits: { keyword: string; found: boolean; importance: string; category: string }[];
    format_issues: { issue: string; severity: string; fix: string; line_hint: string }[];
    content_gaps: { area: string; severity: string; suggestion: string }[];
    quick_wins: { action: string; impact: string; effort: string }[];
    competitive_analysis: {
      strengths_vs_peers: string[];
      weaknesses_vs_peers: string[];
      unique_selling_points: string[];
    };
    optimized_excerpt: string;
    summary: string;
    grade: "A+" | "A" | "B+" | "B" | "C+" | "C" | "D";
  };
}

export function DeepATSScore({ result }: DeepATSScoreProps) {
  const [showExcerpt, setShowExcerpt] = useState(false);
  const [copied, setCopied] = useState(false);

  const gradeColors: Record<string, string> = {
    "A+": "text-green-400 bg-green-500/20",
    "A": "text-green-400 bg-green-500/15",
    "B+": "text-blue-400 bg-blue-500/15",
    "B": "text-blue-400 bg-blue-500/10",
    "C+": "text-yellow-400 bg-yellow-500/15",
    "C": "text-orange-400 bg-orange-500/15",
    "D": "text-red-400 bg-red-500/15",
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.optimized_excerpt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const groupedKeywords = result.keyword_hits.reduce((acc, k) => {
    if (!acc[k.category]) acc[k.category] = [];
    acc[k.category].push(k);
    return acc;
  }, {} as Record<string, typeof result.keyword_hits>);

  return (
    <div className="space-y-4 animate-page-enter">
      {/* Grade + Score Header */}
      <div className="bg-[#0d1117] rounded-xl p-5 text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className={`text-2xl font-bold px-4 py-1.5 rounded-xl ${gradeColors[result.grade] || ""}`}>
            {result.grade}
          </span>
          <div>
            <div className="text-4xl font-bold text-white">{result.ats_score}</div>
            <div className="text-[10px] text-gray-500">ATS 综合评分</div>
          </div>
        </div>
        <div className="text-xs text-gray-400">{result.summary}</div>
        <div className="flex items-center justify-center gap-4 mt-3 text-xs">
          <span className="text-gray-500">行业: <span className="text-gray-300">{result.industry}</span></span>
          <span className="text-gray-500">级别: <span className="text-gray-300">{result.seniority_level}</span></span>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "通过率", value: `${result.pass_probability}%`, color: "text-indigo-400" },
          { label: "关键词", value: `${result.keyword_coverage}%`, color: "text-cyan-400" },
          { label: "格式", value: `${result.format_score}%`, color: "text-green-400" },
          { label: "内容", value: `${result.content_quality}%`, color: "text-amber-400" },
        ].map((s) => (
          <div key={s.label} className="bg-[#111827] rounded-lg p-2.5 text-center border border-[#1e293b]">
            <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
            <div className="text-[9px] text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Competitive Analysis */}
      <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-medium text-white">竞争力分析</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-[#0d1117] rounded-lg p-2.5">
            <div className="text-[10px] text-green-400 mb-1">优势</div>
            {result.competitive_analysis.strengths_vs_peers.map((s, i) => (
              <div key={i} className="text-[11px] text-gray-400 mb-0.5">• {s}</div>
            ))}
          </div>
          <div className="bg-[#0d1117] rounded-lg p-2.5">
            <div className="text-[10px] text-red-400 mb-1">劣势</div>
            {result.competitive_analysis.weaknesses_vs_peers.map((w, i) => (
              <div key={i} className="text-[11px] text-gray-400 mb-0.5">• {w}</div>
            ))}
          </div>
          <div className="bg-[#0d1117] rounded-lg p-2.5">
            <div className="text-[10px] text-amber-400 mb-1">独特卖点</div>
            {result.competitive_analysis.unique_selling_points.map((u, i) => (
              <div key={i} className="text-[11px] text-gray-400 mb-0.5">• {u}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Keywords by Category */}
      <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
        <h4 className="text-xs font-medium text-gray-400 mb-3">关键词扫描 (按类别)</h4>
        {Object.entries(groupedKeywords).map(([cat, keywords]) => (
          <div key={cat} className="mb-2 last:mb-0">
            <div className="text-[10px] text-gray-500 mb-1">{cat}</div>
            <div className="flex flex-wrap gap-1">
              {keywords.map((k, i) => (
                <span
                  key={i}
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    k.found
                      ? k.importance === "critical"
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : "bg-green-500/10 text-green-400"
                      : k.importance === "critical"
                      ? "bg-red-500/20 text-red-400 border border-red-500/30"
                      : "bg-[#1e293b] text-gray-500"
                  }`}
                >
                  {k.found ? "✓" : "✗"} {k.keyword}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Wins with Impact/Effort */}
      <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
        <h4 className="text-xs font-medium text-gray-400 mb-3 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          快速提升方案 (按投入产出比排序)
        </h4>
        <div className="space-y-2">
          {result.quick_wins.map((w, i) => (
            <div key={i} className="bg-[#0d1117] rounded-lg p-3 flex items-start gap-3">
              <span className="text-amber-400 text-xs font-bold mt-0.5">#{i + 1}</span>
              <div className="flex-1">
                <div className="text-xs text-white">{w.action}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">影响: {w.impact}</div>
              </div>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                w.effort === "低" ? "bg-green-500/15 text-green-400" :
                w.effort === "中" ? "bg-yellow-500/15 text-yellow-400" :
                "bg-red-500/15 text-red-400"
              }`}>
                投入: {w.effort}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Format Issues */}
      {result.format_issues.length > 0 && (
        <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
          <h4 className="text-xs font-medium text-gray-400 mb-3 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            格式问题
          </h4>
          <div className="space-y-2">
            {result.format_issues.map((issue, i) => (
              <div key={i} className="bg-[#0d1117] rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    issue.severity === "high" ? "bg-red-500/20 text-red-400" :
                    issue.severity === "medium" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-blue-500/20 text-blue-400"
                  }`}>
                    {issue.severity === "high" ? "严重" : issue.severity === "medium" ? "中等" : "轻微"}
                  </span>
                  <span className="text-xs text-white">{issue.issue}</span>
                </div>
                <div className="text-[10px] text-gray-500 mt-1">📍 {issue.line_hint}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">💡 {issue.fix}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optimized Excerpt */}
      <div>
        <button
          onClick={() => setShowExcerpt(!showExcerpt)}
          className="flex items-center justify-between w-full text-xs text-gray-400 hover:text-white transition-colors bg-[#111827] rounded-xl p-4 border border-[#1e293b]"
        >
          <span className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            优化示例
          </span>
          {showExcerpt ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {showExcerpt && (
          <div className="mt-2 bg-[#0d1117] rounded-lg p-3 relative">
            <button
              onClick={handleCopy}
              className="absolute top-2 right-2 p-1 rounded text-gray-500 hover:text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <p className="text-xs text-gray-300 leading-relaxed pr-6 whitespace-pre-wrap">{result.optimized_excerpt}</p>
          </div>
        )}
      </div>
    </div>
  );
}
