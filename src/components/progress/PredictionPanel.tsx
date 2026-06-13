"use client";

import { TrendingUp, TrendingDown, Minus, Target, Clock, Sparkles } from "lucide-react";

interface PredictionPanelProps {
  data: {
    predicted_score: number;
    pass_probability: number;
    confidence: number;
    trend: "improving" | "stable" | "declining";
    strengths_trend: { dimension: string; trend: string; detail: string }[];
    recommendations: string[];
    estimated_interviews_to_target: number;
    target_score: number;
    summary: string;
  };
}

export function PredictionPanel({ data }: PredictionPanelProps) {
  const trendIcon = data.trend === "improving" ? TrendingUp : data.trend === "declining" ? TrendingDown : Minus;
  const trendColor = data.trend === "improving" ? "text-green-400" : data.trend === "declining" ? "text-red-400" : "text-yellow-400";
  const trendLabel = data.trend === "improving" ? "上升趋势" : data.trend === "declining" ? "下降趋势" : "稳定";

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-5 space-y-4 animate-page-enter">
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-indigo-400" />
        <h3 className="text-sm font-medium text-white">AI 预测分析</h3>
      </div>

      {/* Prediction Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#0d1117] rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-indigo-400">{data.predicted_score}</div>
          <div className="text-[10px] text-gray-500">预测下次分数</div>
        </div>
        <div className="bg-[#0d1117] rounded-lg p-3 text-center">
          <div className={`text-2xl font-bold ${data.pass_probability >= 70 ? "text-green-400" : data.pass_probability >= 50 ? "text-yellow-400" : "text-red-400"}`}>
            {data.pass_probability}%
          </div>
          <div className="text-[10px] text-gray-500">通过概率</div>
        </div>
        <div className="bg-[#0d1117] rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1">
            {(() => { const Icon = trendIcon; return <Icon className={`w-5 h-5 ${trendColor}`} />; })()}
            <span className={`text-sm font-medium ${trendColor}`}>{trendLabel}</span>
          </div>
          <div className="text-[10px] text-gray-500 mt-1">成长趋势</div>
        </div>
      </div>

      {/* Confidence */}
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <span>预测置信度: <span className="text-gray-300">{data.confidence}%</span></span>
        <div className="flex-1 h-1 bg-[#0d1117] rounded-full">
          <div className="h-1 bg-indigo-500 rounded-full" style={{ width: `${data.confidence}%` }} />
        </div>
      </div>

      {/* Target progress */}
      {data.estimated_interviews_to_target > 0 && (
        <div className="bg-indigo-500/10 rounded-lg p-3 flex items-center gap-3">
          <Target className="w-4 h-4 text-indigo-400 shrink-0" />
          <div className="text-xs text-gray-300">
            预计还需 <span className="text-indigo-400 font-bold">{data.estimated_interviews_to_target}</span> 次面试达到目标分数 {data.target_score}
          </div>
        </div>
      )}

      {/* Dimension trends */}
      {data.strengths_trend.length > 0 && (
        <div>
          <div className="text-xs text-gray-400 mb-2">维度变化</div>
          <div className="grid grid-cols-1 gap-1.5">
            {data.strengths_trend.map((d) => (
              <div key={d.dimension} className="flex items-center gap-2 text-xs">
                <span className="text-gray-400 w-16">{d.dimension}</span>
                <span className={`flex-1 ${
                  d.trend.includes("提升") ? "text-green-400" : d.trend.includes("下降") ? "text-red-400" : "text-gray-500"
                }`}>
                  {d.trend}
                </span>
                <span className="text-gray-600">{d.detail}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div>
        <div className="text-xs text-gray-400 mb-2">AI 建议</div>
        <div className="space-y-1.5">
          {data.recommendations.map((r, i) => (
            <div key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
              <span className="text-indigo-400 mt-0.5">▸</span> {r}
            </div>
          ))}
        </div>
      </div>

      <div className="text-xs text-gray-500 italic">{data.summary}</div>
    </div>
  );
}
