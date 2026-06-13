"use client";

import { CheckCircle, AlertCircle, ArrowRight, Key } from "lucide-react";

interface CoachFeedbackProps {
  feedback: {
    quality_score: number;
    strengths: string[];
    improvements: string[];
    follow_up_hint: string;
    keyword_missing: string[];
  };
  visible: boolean;
}

export function CoachFeedback({ feedback, visible }: CoachFeedbackProps) {
  if (!visible || !feedback) return null;

  const scoreColor =
    feedback.quality_score >= 8 ? "text-green-400" :
    feedback.quality_score >= 6 ? "text-yellow-400" :
    "text-red-400";

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4 animate-page-enter">
      <div className="flex items-center gap-2 mb-3">
        <div className={`text-lg font-bold ${scoreColor}`}>{feedback.quality_score}/10</div>
        <span className="text-xs text-gray-500">即时反馈</span>
      </div>

      {feedback.strengths.length > 0 && (
        <div className="mb-2">
          {feedback.strengths.map((s, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-green-400 mb-1">
              <CheckCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {s}
            </div>
          ))}
        </div>
      )}

      {feedback.improvements.length > 0 && (
        <div className="mb-2">
          {feedback.improvements.map((s, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-amber-400 mb-1">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {s}
            </div>
          ))}
        </div>
      )}

      {feedback.follow_up_hint && (
        <div className="flex items-start gap-1.5 text-xs text-cyan-400 mt-2 pt-2 border-t border-[#1e293b]">
          <ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          可能追问: {feedback.follow_up_hint}
        </div>
      )}

      {feedback.keyword_missing.length > 0 && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
          <Key className="w-3 h-3" />
          遗漏关键词: {feedback.keyword_missing.join("、")}
        </div>
      )}
    </div>
  );
}
