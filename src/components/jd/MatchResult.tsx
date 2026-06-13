"use client";

import type { JDAnalysis } from "@/types";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Target,
  Lightbulb,
  TrendingUp,
  BarChart3,
} from "lucide-react";

interface MatchResultProps {
  result: JDAnalysis;
  onOptimize?: () => void;
  optimizing?: boolean;
}

export function MatchResult({ result, onOptimize, optimizing }: MatchResultProps) {
  const matchColor = result.match_score >= 80 ? "text-green-400" : result.match_score >= 60 ? "text-yellow-400" : "text-red-400";
  const matchBg = result.match_score >= 80 ? "bg-green-500/10" : result.match_score >= 60 ? "bg-yellow-500/10" : "bg-red-500/10";

  return (
    <div className="space-y-6">
      {/* Match Score Header */}
      <div className={`${matchBg} rounded-xl p-6 text-center`}>
        <div className="text-sm text-gray-400 mb-2">匹配度</div>
        <div className={`text-5xl font-bold ${matchColor}`}>{result.match_score}%</div>
        <div className="text-sm text-gray-400 mt-2">{result.summary}</div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#0d1117] rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-indigo-400">{result.keyword_match_rate}%</div>
          <div className="text-xs text-gray-400 mt-1">关键词匹配率</div>
        </div>
        <div className="bg-[#0d1117] rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-cyan-400">{result.skill_match.length}</div>
          <div className="text-xs text-gray-400 mt-1">技能评估项</div>
        </div>
      </div>

      {/* Skill Match */}
      <div className="bg-[#111827] rounded-xl p-5 border border-[#1e293b]">
        <h3 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-indigo-400" />
          技能匹配详情
        </h3>
        <div className="space-y-2">
          {result.skill_match.map((skill, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              {skill.candidate_has ? (
                <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span className="text-gray-300 flex-1">{skill.skill}</span>
              {skill.required && (
                <span className="text-xs px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded">必需</span>
              )}
              <span className={`text-xs ${
                skill.level === "匹配" ? "text-green-400" : skill.level === "部分匹配" ? "text-yellow-400" : "text-red-400"
              }`}>
                {skill.level}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Gap Analysis */}
      {result.gap_analysis.length > 0 && (
        <div className="bg-[#111827] rounded-xl p-5 border border-[#1e293b]">
          <h3 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            差距分析
          </h3>
          <div className="space-y-3">
            {result.gap_analysis.map((gap, i) => (
              <div key={i} className="bg-[#0d1117] rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    gap.severity === "high" ? "bg-red-500/20 text-red-400" :
                    gap.severity === "medium" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-blue-500/20 text-blue-400"
                  }`}>
                    {gap.severity === "high" ? "高" : gap.severity === "medium" ? "中" : "低"}
                  </span>
                  <span className="text-sm text-white">{gap.area}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">{gap.suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interview Focus */}
      {result.interview_focus.length > 0 && (
        <div className="bg-[#111827] rounded-xl p-5 border border-[#1e293b]">
          <h3 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-cyan-400" />
            面试重点考察方向
          </h3>
          <ul className="space-y-2">
            {result.interview_focus.map((focus, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-cyan-400 mt-0.5">▸</span>
                {focus}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Resume Tips */}
      {result.tailored_resume_tips.length > 0 && (
        <div className="bg-[#111827] rounded-xl p-5 border border-[#1e293b]">
          <h3 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            简历优化建议
          </h3>
          <ul className="space-y-2">
            {result.tailored_resume_tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-amber-400 mt-0.5">✦</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Optimize Button */}
      {onOptimize && (
        <button
          onClick={onOptimize}
          disabled={optimizing}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 text-white rounded-lg px-4 py-3 text-sm font-medium transition-all"
        >
          {optimizing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              AI 定制优化中...
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4" />
              一键定制优化简历
            </>
          )}
        </button>
      )}
    </div>
  );
}
