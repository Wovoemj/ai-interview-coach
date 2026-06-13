"use client";

import { useState } from "react";
import { CheckCircle, XCircle, HelpCircle } from "lucide-react";
import type { PracticeQuiz as QuizType } from "@/types";

export function PracticeQuiz({ quizzes }: { quizzes: QuizType[] }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  if (!quizzes?.length) return null;

  const handleAnswer = (qi: number, option: string) => {
    setAnswers((prev) => ({ ...prev, [qi]: option }));
    setRevealed((prev) => ({ ...prev, [qi]: true }));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <HelpCircle className="w-4.5 h-4.5 text-purple-400" />
        <h3 className="text-sm font-medium text-white">练习题</h3>
      </div>
      {quizzes.map((q, i) => {
        const isRevealed = revealed[i];
        const isCorrect = answers[i] === q.correct_answer;
        return (
          <div key={i} className="bg-[#0d1117] rounded-xl p-4 border border-[#1e293b]">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-gray-500">#{i + 1}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  q.difficulty === "hard"
                    ? "bg-red-500/20 text-red-400"
                    : q.difficulty === "medium"
                    ? "bg-yellow-500/20 text-yellow-400"
                    : "bg-green-500/20 text-green-400"
                }`}
              >
                {q.difficulty}
              </span>
            </div>
            <p className="text-sm text-gray-200 mb-3">{q.question}</p>
            <div className="space-y-2">
              {q.options.map((opt, j) => {
                const isSelected = answers[i] === opt.charAt(0);
                const isCorrectOption = opt.charAt(0) === q.correct_answer;
                let optStyle = "border-[#1e293b] hover:border-[#334155]";
                if (isRevealed) {
                  if (isCorrectOption) optStyle = "border-green-500 bg-green-500/10";
                  else if (isSelected && !isCorrectOption) optStyle = "border-red-500 bg-red-500/10";
                }
                return (
                  <button
                    key={j}
                    onClick={() => !isRevealed && handleAnswer(i, opt.charAt(0))}
                    disabled={isRevealed}
                    className={`w-full text-left px-3 py-2 border rounded-lg text-sm text-gray-300 transition-colors disabled:cursor-default ${optStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {isRevealed && (
              <div className={`mt-3 flex items-start gap-2 text-sm ${isCorrect ? "text-green-400" : "text-red-400"}`}>
                {isCorrect ? <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 mt-0.5 shrink-0" />}
                <span>{q.explanation}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
