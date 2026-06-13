"use client";

import type { ResumeAnalysis } from "@/types";
import { scoreColor, scoreBg } from "@/lib/utils";
import {
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Search,
} from "lucide-react";
import { PieChart } from "./PieChart";
import { AnalysisPieChart } from "./AnalysisPieChart";

export function AnalysisResult({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <div className="space-y-5 w-full">
      {/* Score overview */}
      <div className="flex justify-center">
        <PieChart overallScore={analysis.overall_score} atsScore={analysis.ats_score} size={140} />
      </div>

      {/* Analysis content distribution */}
      <AnalysisPieChart analysis={analysis} />

      <p className="text-sm text-gray-300 italic">{analysis.one_line_summary}</p>

      {/* Strengths */}
      {analysis.highlight_strengths?.length > 0 && (
        <Section icon={CheckCircle} title="简历亮点" color="text-green-400">
          <ul className="space-y-1.5">
            {analysis.highlight_strengths.map((s, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-green-400 mt-0.5">+</span>
                {s}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Formatting issues */}
      {analysis.formatting_issues?.length > 0 && (
        <Section icon={AlertTriangle} title="格式问题" color="text-yellow-400">
          <div className="space-y-3">
            {analysis.formatting_issues.map((item, i) => (
              <div key={i} className="bg-[#0d1117] rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded ${
                      item.severity === "high"
                        ? "bg-red-500/20 text-red-400"
                        : item.severity === "medium"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {item.severity}
                  </span>
                  <span className="text-sm text-gray-300">{item.issue}</span>
                </div>
                <p className="text-xs text-gray-500 ml-16">{item.suggestion}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Content gaps */}
      {analysis.content_gaps?.length > 0 && (
        <Section icon={Search} title="内容缺失" color="text-orange-400">
          <div className="space-y-2">
            {analysis.content_gaps.map((item, i) => (
              <div key={i} className="text-sm">
                <span className="text-orange-400">-</span>{" "}
                <span className="text-gray-300">{item.gap}</span>
                <span className="text-gray-500 ml-1">→ {item.suggestion}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Keywords */}
      {analysis.keyword_suggestions?.length > 0 && (
        <Section icon={Lightbulb} title="推荐关键词" color="text-indigo-400">
          <div className="flex flex-wrap gap-2">
            {analysis.keyword_suggestions.map((kw, i) => (
              <span
                key={i}
                className="text-xs px-2.5 py-1 bg-indigo-500/15 text-indigo-400 rounded-full"
              >
                {kw}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Improvement suggestions */}
      {analysis.improvement_suggestions?.length > 0 && (
        <Section icon={TrendingUp} title="优化建议" color="text-blue-400">
          <div className="space-y-2">
            {analysis.improvement_suggestions.map((item, i) => (
              <div key={i} className="bg-[#0d1117] rounded-lg p-3">
                <span className="text-xs text-blue-400 font-medium">{item.category}</span>
                <p className="text-sm text-gray-300 mt-1">{item.detail}</p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function ScoreCard({ label, score }: { label: string; score: number }) {
  return (
    <div className={`rounded-xl p-4 ${scoreBg(score)}`}>
      <div className="text-sm text-gray-400 mb-1">{label}</div>
      <div className={`text-3xl font-bold ${scoreColor(score)}`}>{score}</div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  color,
  children,
}: {
  icon: React.ElementType;
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-4.5 h-4.5 ${color}`} />
        <h3 className="text-sm font-medium text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}
