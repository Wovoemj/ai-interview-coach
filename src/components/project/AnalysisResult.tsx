"use client";

import type { ProjectAnalysis } from "@/types";
import {
  Layers,
  MessageCircle,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  HelpCircle,
} from "lucide-react";

export function AnalysisResult({ analysis }: { analysis: ProjectAnalysis }) {
  return (
    <div className="space-y-4">
      {/* Architecture summary */}
      <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1 rounded-md bg-indigo-500/15">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <h3 className="text-sm font-medium text-white">架构概述</h3>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">{analysis.architecture_summary}</p>
      </div>

      {/* Tech stack */}
      {analysis.tech_stack_detail?.length > 0 && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
          <h3 className="text-sm font-medium text-white mb-3">技术栈详情</h3>
          <div className="grid grid-cols-1 gap-1.5">
            {analysis.tech_stack_detail.map((tech, i) => (
              <div key={i} className="flex items-center gap-3 bg-[#0d1117] rounded-lg px-3 py-2">
                <span className="text-sm text-white font-medium w-24 shrink-0">{tech.name}</span>
                <span className="text-xs text-gray-400 flex-1 truncate">{tech.purpose}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                    tech.depth === "expert"
                      ? "bg-green-500/20 text-green-400"
                      : tech.depth === "moderate"
                      ? "bg-yellow-500/20 text-yellow-400"
                      : "bg-gray-500/20 text-gray-400"
                  }`}
                >
                  {tech.depth}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strengths + Weaknesses side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {analysis.strengths?.length > 0 && (
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1 rounded-md bg-green-500/15">
                <CheckCircle className="w-3.5 h-3.5 text-green-400" />
              </div>
              <h3 className="text-sm font-medium text-white">项目亮点</h3>
            </div>
            <ul className="space-y-1.5">
              {analysis.strengths.map((s, i) => (
                <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                  <span className="text-green-400 mt-0.5">+</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.potential_weaknesses?.length > 0 && (
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1 rounded-md bg-yellow-500/15">
                <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
              </div>
              <h3 className="text-sm font-medium text-white">可能被质疑</h3>
            </div>
            <ul className="space-y-1.5">
              {analysis.potential_weaknesses.map((w, i) => (
                <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                  <span className="text-yellow-400 mt-0.5">!</span>
                  {w}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Interview questions */}
      {analysis.interview_questions?.length > 0 && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1 rounded-md bg-blue-500/15">
              <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <h3 className="text-sm font-medium text-white">面试可能问到的问题</h3>
          </div>
          <div className="space-y-2">
            {analysis.interview_questions.map((q, i) => (
              <div key={i} className="bg-[#0d1117] rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded ${
                      q.difficulty === "hard"
                        ? "bg-red-500/20 text-red-400"
                        : q.difficulty === "medium"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-green-500/20 text-green-400"
                    }`}
                  >
                    {q.difficulty}
                  </span>
                  <span className="text-xs text-gray-500">{q.category}</span>
                </div>
                <p className="text-sm text-white">{q.question}</p>
                {q.talking_point && (
                  <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">策略: {q.talking_point}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Talking points + Improvement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {analysis.talking_points?.length > 0 && (
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1 rounded-md bg-indigo-500/15">
                <MessageCircle className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <h3 className="text-sm font-medium text-white">面试话术</h3>
            </div>
            <ul className="space-y-1.5">
              {analysis.talking_points.map((t, i) => (
                <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">*</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.improvement_suggestions?.length > 0 && (
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1 rounded-md bg-amber-500/15">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <h3 className="text-sm font-medium text-white">改进建议</h3>
            </div>
            <ul className="space-y-1.5">
              {analysis.improvement_suggestions.map((s, i) => (
                <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                  <span className="text-amber-400 mt-0.5">#</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Design patterns */}
      {analysis.design_patterns?.length > 0 && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
          <h3 className="text-sm font-medium text-white mb-2">设计模式</h3>
          <div className="flex flex-wrap gap-1.5">
            {analysis.design_patterns.map((p, i) => (
              <span key={i} className="text-xs px-2 py-1 bg-purple-500/15 text-purple-400 rounded-full">
                {p}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
