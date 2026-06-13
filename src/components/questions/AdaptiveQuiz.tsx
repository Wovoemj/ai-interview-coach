"use client";

import { useState } from "react";
import { Sparkles, CheckCircle, XCircle, ArrowRight } from "lucide-react";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";

interface AdaptiveQuizProps {
  onGenerate: () => void;
  loading: boolean;
  questions: {
    id: number;
    question_text: string;
    answer_text: string;
    explanation: string;
    category: string;
    difficulty: string;
    tags: string[];
  }[];
  strategy?: string;
}

export function AdaptiveQuiz({ onGenerate, loading, questions, strategy }: AdaptiveQuizProps) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [results, setResults] = useState<Record<number, boolean>>({});

  const handleAnswer = (questionId: number, answer: string, correctAnswer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    setRevealed((prev) => ({ ...prev, [questionId]: true }));
    setResults((prev) => ({ ...prev, [questionId]: answer === correctAnswer }));
  };

  const correctCount = Object.values(results).filter(Boolean).length;
  const totalRevealed = Object.keys(results).length;

  return (
    <div className="space-y-4">
      {/* Strategy info */}
      {strategy && (
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-3 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <div className="text-xs text-indigo-400 font-medium">自适应策略</div>
            <div className="text-xs text-gray-400 mt-0.5">{strategy}</div>
          </div>
        </div>
      )}

      {/* Score summary */}
      {totalRevealed > 0 && (
        <div className="flex items-center gap-3 text-sm">
          <span className="text-gray-400">正确率:</span>
          <span className={`font-bold ${correctCount / totalRevealed >= 0.7 ? "text-green-400" : "text-red-400"}`}>
            {correctCount}/{totalRevealed} ({Math.round((correctCount / totalRevealed) * 100)}%)
          </span>
        </div>
      )}

      {/* Questions */}
      {questions.map((q, idx) => (
        <div key={q.id} className="bg-[#111827] rounded-xl border border-[#1e293b] p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-gray-500">#{idx + 1}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded ${
              q.difficulty === "easy" ? "bg-green-500/15 text-green-400" :
              q.difficulty === "hard" ? "bg-red-500/15 text-red-400" :
              "bg-yellow-500/15 text-yellow-400"
            }`}>
              {q.difficulty === "easy" ? "简单" : q.difficulty === "hard" ? "困难" : "中等"}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 bg-cyan-500/15 text-cyan-400 rounded">
              {q.category}
            </span>
            {revealed[q.id] && (
              results[q.id] ? (
                <CheckCircle className="w-4 h-4 text-green-400 ml-auto" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400 ml-auto" />
              )
            )}
          </div>
          <p className="text-sm text-white mb-3">{q.question_text}</p>

          {/* Answer section */}
          {revealed[q.id] ? (
            <div className="space-y-2">
              <div className="bg-[#0d1117] rounded-lg p-3">
                <div className="text-[10px] text-green-400 mb-1">参考答案</div>
                <div className="text-xs text-gray-300">
                  <MarkdownRenderer content={q.answer_text} />
                </div>
              </div>
              {q.explanation && (
                <div className="text-xs text-gray-500">
                  💡 {q.explanation}
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleAnswer(q.id, "viewed", q.answer_text)}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              查看答案 <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      ))}

      {/* Generate more */}
      <button
        onClick={onGenerate}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            AI 生成中...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            继续练习 (自适应出题)
          </>
        )}
      </button>
    </div>
  );
}
