"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Trash2, CheckCircle } from "lucide-react";
import type { Question } from "@/types";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";

interface QuestionCardProps {
  question: Question;
  onDelete?: (id: number) => void;
}

export function QuestionCard({ question, onDelete }: QuestionCardProps) {
  const [expanded, setExpanded] = useState(false);

  const diffColor =
    question.difficulty === "easy"
      ? "bg-green-500/20 text-green-400"
      : question.difficulty === "hard"
      ? "bg-red-500/20 text-red-400"
      : "bg-yellow-500/20 text-yellow-400";

  const diffLabel =
    question.difficulty === "easy" ? "简单" : question.difficulty === "hard" ? "困难" : "中等";

  const tags: string[] = (() => {
    try {
      return typeof question.tags === "string" ? JSON.parse(question.tags) : question.tags || [];
    } catch {
      return [];
    }
  })();

  return (
    <div className="bg-[#111827] rounded-xl border border-[#1e293b] overflow-hidden group">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 flex items-start gap-3 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {question.company && (
              <span className="text-xs px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-full">
                {question.company}
              </span>
            )}
            {question.category && (
              <span className="text-xs px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-full">
                {question.category}
              </span>
            )}
            <span className={`text-xs px-2 py-0.5 rounded-full ${diffColor}`}>
              {diffLabel}
            </span>
          </div>
          <p className="text-sm text-white leading-relaxed">{question.question_text}</p>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {tags.map((tag, i) => (
                <span key={i} className="text-[10px] px-1.5 py-0.5 bg-[#1e293b] text-gray-500 rounded">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(question.id); }}
              className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </div>
      </button>

      {/* Expanded Answer */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-[#1e293b]">
          <div className="mt-4">
            <h4 className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-green-400" />
              参考答案
            </h4>
            <div className="bg-[#0d1117] rounded-lg p-4 text-sm text-gray-300">
              <MarkdownRenderer content={question.answer_text} />
            </div>
          </div>
          {question.explanation && (
            <div className="mt-3">
              <h4 className="text-xs font-medium text-gray-400 mb-2">💡 解题思路</h4>
              <p className="text-sm text-gray-400 leading-relaxed">{question.explanation}</p>
            </div>
          )}
          <div className="text-[10px] text-gray-600 mt-3">
            {new Date(question.created_at).toLocaleString("zh-CN")}
          </div>
        </div>
      )}
    </div>
  );
}
