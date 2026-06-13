"use client";

import type { InterviewReport as ReportType } from "@/types";
import { scoreColor } from "@/lib/utils";
import {
  Award,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  BarChart3,
} from "lucide-react";

export function InterviewReport({ report, language = "zh" }: { report: ReportType; language?: string }) {
  const isEn = language === "en";
  const gradeColors: Record<string, string> = {
    S: "text-yellow-400 bg-yellow-500/20",
    A: "text-green-400 bg-green-500/20",
    B: "text-blue-400 bg-blue-500/20",
    C: "text-orange-400 bg-orange-500/20",
    D: "text-red-400 bg-red-500/20",
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Overall */}
      <div className="flex items-center gap-6">
        <div className="text-center">
          <div className={`text-5xl font-bold ${scoreColor(report.overall_score)}`}>
            {report.overall_score}
          </div>
          <div className="text-xs text-gray-500 mt-1">综合评分</div>
        </div>
        <div className={`text-3xl font-bold px-4 py-2 rounded-xl ${gradeColors[report.grade] || ""}`}>
          {report.grade}
        </div>
        <div className="text-sm text-gray-400">
          通过概率 <span className="text-white font-medium">{report.pass_probability}%</span>
        </div>
      </div>

      {/* Summary */}
      <p className="text-sm text-gray-300 bg-[#0d1117] rounded-xl p-4">{report.summary}</p>

      {/* Dimensions */}
      <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-medium text-white">{isEn ? "Multi-Dimension Assessment" : "多维度评估"}</h3>
        </div>
        <div className="space-y-3">
          {Object.entries(report.dimensions).map(([key, dim], idx) => {
            const labels: Record<string, { zh: string; en: string }> = {
              technical_knowledge: { zh: "技术知识", en: "Technical Knowledge" },
              problem_solving: { zh: "问题解决", en: "Problem Solving" },
              communication: { zh: "沟通表达", en: "Communication" },
              project_depth: { zh: "项目理解", en: "Project Depth" },
              system_design: { zh: "系统设计", en: "System Design" },
            };
            const label = labels[key]?.[language as "zh" | "en"] || labels[key]?.zh || key;
            return (
              <div
                key={key}
                className="animate-stagger"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-400">{label}</span>
                  <span className={`text-xs font-medium ${scoreColor(dim.score)}`}>{dim.score}</span>
                </div>
                <div
                  className="w-full bg-[#0d1117] rounded-full h-1.5"
                  role="progressbar"
                  aria-valuenow={dim.score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={label}
                >
                  <div
                    className={`h-1.5 rounded-full animate-bar-fill ${
                      dim.score >= 80 ? "bg-green-500" : dim.score >= 60 ? "bg-yellow-500" : "bg-red-500"
                    }`}
                    style={{ width: `${dim.score}%`, animationDelay: `${300 + idx * 100}ms` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{dim.comment}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Strengths */}
      {report.strengths?.length > 0 && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-green-400" />
            <h3 className="text-sm font-medium text-white">{isEn ? "Strengths" : "表现亮点"}</h3>
          </div>
          <ul className="space-y-1.5">
            {report.strengths.map((s, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-green-400">+</span> {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Weaknesses */}
      {report.weaknesses?.length > 0 && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            <h3 className="text-sm font-medium text-white">{isEn ? "Areas for Improvement" : "需要改进"}</h3>
          </div>
          <ul className="space-y-1.5">
            {report.weaknesses.map((w, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-yellow-400">-</span> {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {report.recommendations?.length > 0 && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-medium text-white">{isEn ? "Recommendations" : "改进建议"}</h3>
          </div>
          <ul className="space-y-1.5">
            {report.recommendations.map((r, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-blue-400">*</span> {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
