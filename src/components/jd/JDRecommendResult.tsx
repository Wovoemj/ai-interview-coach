"use client";

import type { JDRecommendResult } from "@/types";
import {
  Target,
  TrendingUp,
  CheckCircle,
  XCircle,
  Lightbulb,
  BarChart3,
  Briefcase,
} from "lucide-react";

interface JDRecommendResultProps {
  result: JDRecommendResult;
}

export function JDRecommendResult({ result }: JDRecommendResultProps) {
  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-xl p-6 text-center border border-indigo-500/20">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <Briefcase className="w-6 h-6 text-white" />
        </div>
        <div className="text-lg font-medium text-white mb-2">职业方向推荐</div>
        <p className="text-sm text-gray-400 leading-relaxed">{result.summary}</p>
      </div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {result.recommendations.map((rec, i) => (
          <div
            key={i}
            className="bg-[#111827] rounded-xl border border-[#1e293b] overflow-hidden hover:border-indigo-500/30 transition-colors"
          >
            {/* Header */}
            <div className="p-5 pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <h3 className="text-base font-medium text-white truncate">{rec.position}</h3>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{rec.reason}</p>
                </div>

                {/* Score Circle */}
                <div className="shrink-0">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    rec.match_score >= 80 ? "bg-green-500/15" : rec.match_score >= 60 ? "bg-yellow-500/15" : "bg-red-500/15"
                  }`}>
                    <div className="text-center">
                      <div className={`text-lg font-bold ${
                        rec.match_score >= 80 ? "text-green-400" : rec.match_score >= 60 ? "text-yellow-400" : "text-red-400"
                      }`}>
                        {rec.match_score}
                      </div>
                      <div className="text-[10px] text-gray-500">匹配</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Keywords */}
            <div className="px-5 pb-4 space-y-3">
              {/* Match Keywords */}
              {rec.match_keywords.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1.5">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                    <span>匹配关键词</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.match_keywords.map((kw, j) => (
                      <span
                        key={j}
                        className="px-2 py-0.5 rounded-md bg-green-500/10 text-green-400 text-[11px] border border-green-500/20"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Gap Keywords */}
              {rec.gap_keywords.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1.5">
                    <XCircle className="w-3 h-3 text-yellow-400" />
                    <span>可提升方向</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.gap_keywords.map((kw, j) => (
                      <span
                        key={j}
                        className="px-2 py-0.5 rounded-md bg-yellow-500/10 text-yellow-400 text-[11px] border border-yellow-500/20"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestion */}
              {rec.suggestion && (
                <div className="flex items-start gap-1.5 pt-1">
                  <Lightbulb className="w-3 h-3 text-amber-400 mt-0.5 shrink-0" />
                  <span className="text-xs text-amber-400/80">{rec.suggestion}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
