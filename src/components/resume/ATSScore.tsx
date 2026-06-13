"use client";

import { CheckCircle, XCircle, AlertTriangle, Zap, FileSearch } from "lucide-react";

interface ATSScoreProps {
  result: {
    ats_score: number;
    pass_probability: number;
    keyword_coverage: number;
    format_score: number;
    sections_found: string[];
    sections_missing: string[];
    keyword_hits: { keyword: string; found: boolean; importance: string }[];
    critical_issues: { issue: string; fix: string }[];
    quick_wins: string[];
    summary: string;
  };
}

export function ATSScore({ result }: ATSScoreProps) {
  const scoreColor = result.ats_score >= 80 ? "text-green-400" : result.ats_score >= 60 ? "text-yellow-400" : "text-red-400";
  const scoreBg = result.ats_score >= 80 ? "bg-green-500/10" : result.ats_score >= 60 ? "bg-yellow-500/10" : "bg-red-500/10";

  return (
    <div className="space-y-5">
      {/* Score Header */}
      <div className={`${scoreBg} rounded-xl p-6 text-center`}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <FileSearch className="w-5 h-5 text-indigo-400" />
          <span className="text-sm text-gray-400">ATS 通过率</span>
        </div>
        <div className={`text-5xl font-bold ${scoreColor}`}>{result.ats_score}%</div>
        <div className="text-sm text-gray-400 mt-2">{result.summary}</div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "通过概率", value: `${result.pass_probability}%`, color: "text-indigo-400" },
          { label: "关键词覆盖", value: `${result.keyword_coverage}%`, color: "text-cyan-400" },
          { label: "格式规范", value: `${result.format_score}%`, color: "text-green-400" },
        ].map((s) => (
          <div key={s.label} className="bg-[#0d1117] rounded-lg p-3 text-center">
            <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Sections */}
      <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
        <h4 className="text-xs font-medium text-gray-400 mb-3">简历板块检测</h4>
        <div className="flex flex-wrap gap-1.5">
          {result.sections_found.map((s, i) => (
            <span key={i} className="text-xs px-2 py-1 bg-green-500/15 text-green-400 rounded-full flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> {s}
            </span>
          ))}
          {result.sections_missing.map((s, i) => (
            <span key={i} className="text-xs px-2 py-1 bg-red-500/15 text-red-400 rounded-full flex items-center gap-1">
              <XCircle className="w-3 h-3" /> {s}
            </span>
          ))}
        </div>
      </div>

      {/* Keyword Hits */}
      <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
        <h4 className="text-xs font-medium text-gray-400 mb-3">关键词扫描</h4>
        <div className="flex flex-wrap gap-1.5">
          {result.keyword_hits.map((k, i) => (
            <span
              key={i}
              className={`text-xs px-2 py-1 rounded-full ${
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
              {k.importance === "critical" && !k.found && " ⚠️"}
            </span>
          ))}
        </div>
      </div>

      {/* Critical Issues */}
      {result.critical_issues.length > 0 && (
        <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
          <h4 className="text-xs font-medium text-gray-400 mb-3 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            严重问题（必须修复）
          </h4>
          <div className="space-y-2">
            {result.critical_issues.map((issue, i) => (
              <div key={i} className="bg-[#0d1117] rounded-lg p-3">
                <div className="text-sm text-red-400">{issue.issue}</div>
                <div className="text-xs text-gray-400 mt-1">💡 {issue.fix}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Wins */}
      {result.quick_wins.length > 0 && (
        <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b]">
          <h4 className="text-xs font-medium text-gray-400 mb-3 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            快速提升建议
          </h4>
          <ul className="space-y-1.5">
            {result.quick_wins.map((w, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-amber-400 mt-0.5">⚡</span> {w}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
