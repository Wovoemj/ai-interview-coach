"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Award, BarChart3, Target, Zap, Brain, Sparkles } from "lucide-react";
import { ScoreTrendChart } from "@/components/progress/ScoreTrendChart";
import { SessionComparison } from "@/components/progress/SessionComparison";
import { RadarChart } from "@/components/progress/RadarChart";
import { SkillTimeline } from "@/components/progress/SkillTimeline";
import { DimensionHeatmap } from "@/components/progress/DimensionHeatmap";
import { PredictionPanel } from "@/components/progress/PredictionPanel";
import { KnowledgeGraph } from "@/components/progress/KnowledgeGraph";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

interface ProgressData {
  sessions: { id: number; role: string; style: string; total_score: number | null; started_at: string; message_count: number }[];
  overall: {
    total_interviews: number;
    avg_score: number;
    best_score: number;
    latest_score: number;
    score_trend: number[];
  };
  dimensions_over_time: { session_id: number; date: string; scores: Record<string, number> }[];
}

interface AnalyticsData {
  dimension_trends: { session_id: number; date: string; scores: Record<string, number> }[];
  skill_radar: Record<string, number> | null;
  weakness_ranking: { dimension: string; avg_score: number }[];
  style_performance: { style: string; avg_score: number; count: number }[];
  improvement_rate: number;
}

import { DIMENSION_LABELS, STYLE_NAMES } from "@/lib/constants";

export default function ProgressPage() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/interview/progress").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/interview/analytics").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/interview/predict").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([progressData, analyticsData, predictionData]) => {
        if (progressData && progressData.sessions) setData(progressData);
        if (analyticsData) setAnalytics(analyticsData);
        if (predictionData) setPrediction(predictionData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="加载进度数据..." />;
  if (!data || data.sessions.length === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">进度追踪</h1>
        <EmptyState
          icon={<TrendingUp className="w-full h-full" />}
          title="暂无面试数据"
          description="完成至少一场面试后，这里会显示你的进步趋势"
        />
      </div>
    );
  }

  const improvement = data.overall.score_trend.length >= 2
    ? data.overall.score_trend[data.overall.score_trend.length - 1] - data.overall.score_trend[0]
    : 0;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto animate-page-enter relative">
      {/* 背景装饰 */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-indigo-500/5 to-cyan-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent mb-8">数据分析看板</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "总面试次数", value: data.overall.total_interviews, icon: BarChart3, color: "text-blue-400", bg: "bg-blue-500/15", glow: "hover:shadow-blue-500/10" },
          { label: "平均分数", value: data.overall.avg_score, icon: TrendingUp, color: "text-indigo-400", bg: "bg-indigo-500/15", glow: "hover:shadow-indigo-500/10" },
          { label: "最高分数", value: data.overall.best_score, icon: Award, color: "text-emerald-400", bg: "bg-emerald-500/15", glow: "hover:shadow-emerald-500/10" },
          {
            label: "进步幅度",
            value: improvement > 0 ? `+${improvement}` : `${improvement}`,
            icon: TrendingUp,
            color: improvement >= 0 ? "text-emerald-400" : "text-red-400",
            bg: improvement >= 0 ? "bg-emerald-500/15" : "bg-red-500/15",
            glow: improvement >= 0 ? "hover:shadow-emerald-500/10" : "hover:shadow-red-500/10",
          },
        ].map((s) => (
          <div key={s.label} className={`glass-card rounded-xl p-5 hover:bg-white/8 hover:border-white/15 transition-all duration-300 hover:shadow-lg ${s.glow} hover:-translate-y-0.5`}>
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div className="text-3xl font-bold text-white">{s.value}</div>
            <div className="text-xs text-gray-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Skill Radar + Weakness */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Radar */}
          {analytics.skill_radar && Object.keys(analytics.skill_radar).length > 0 && (
            <div className="glass-card rounded-xl p-5 hover:border-white/15 transition-all duration-300">
              <h3 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-indigo-500/15">
                  <Target className="w-4 h-4 text-indigo-400" />
                </div>
                能力雷达图（近 3 次均值）
              </h3>
              <div className="flex justify-center">
                <RadarChart data={analytics.skill_radar} size={240} />
              </div>
            </div>
          )}

          {/* Weakness Ranking */}
          {analytics.weakness_ranking.length > 0 && (
            <div className="glass-card rounded-xl p-5 hover:border-white/15 transition-all duration-300">
              <h3 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-amber-500/15">
                  <Brain className="w-4 h-4 text-amber-400" />
                </div>
                薄弱项排行
              </h3>
              <div className="space-y-3">
                {analytics.weakness_ranking.map((w, i) => (
                  <div key={w.dimension} className="flex items-center gap-3">
                    <span className={`text-xs w-5 h-5 rounded-full flex items-center justify-center ${
                      i === 0 ? "bg-red-500/20 text-red-400" :
                      i === 1 ? "bg-orange-500/20 text-orange-400" :
                      "bg-[#1e293b] text-gray-500"
                    }`}>
                      {i + 1}
                    </span>
                    <span className="text-sm text-gray-300 flex-1">{DIMENSION_LABELS[w.dimension] || w.dimension}</span>
                    <div className="w-24 h-2 bg-[#0d1117] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          w.avg_score >= 80 ? "bg-green-500" : w.avg_score >= 60 ? "bg-yellow-500" : "bg-red-500"
                        }`}
                        style={{ width: `${w.avg_score}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-white w-8 text-right">{w.avg_score}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Style Performance */}
      {analytics && analytics.style_performance.length > 0 && (
        <div className="glass-card rounded-xl p-5 mb-6 hover:border-white/15 transition-all duration-300">
          <h3 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg bg-cyan-500/15">
              <Zap className="w-4 h-4 text-cyan-400" />
            </div>
            不同面试风格表现
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {analytics.style_performance.map((s) => (
              <div key={s.style} className="bg-[#0d1117] rounded-lg p-3 text-center">
                <div className="text-xs text-gray-500 mb-1">{STYLE_NAMES[s.style] || s.style}</div>
                <div className={`text-2xl font-bold ${
                  s.avg_score >= 80 ? "text-green-400" : s.avg_score >= 60 ? "text-yellow-400" : "text-red-400"
                }`}>
                  {s.avg_score}
                </div>
                <div className="text-[10px] text-gray-600 mt-1">{s.count} 次面试</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Prediction */}
      {prediction && (
        <div className="mb-6">
          <PredictionPanel data={prediction} />
        </div>
      )}

      {/* Knowledge Graph */}
      {analytics && analytics.weakness_ranking.length > 0 && (
        <div className="mb-6">
          <KnowledgeGraph
            data={analytics.weakness_ranking.map((w) => ({
              dimension: w.dimension,
              score: w.avg_score,
              sessions: data.sessions.length,
            }))}
          />
        </div>
      )}

      {/* Score trend */}
      <div className="mb-6">
        <ScoreTrendChart
          data={data.sessions
            .filter((s) => s.total_score !== null)
            .map((s) => ({ date: s.started_at, score: s.total_score! }))}
        />
      </div>

      {/* Skill Timeline */}
      {data.dimensions_over_time.length >= 2 && (
        <div className="glass-card rounded-xl p-5 mb-6 hover:border-white/15 transition-all duration-300">
          <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-500/15">
              <Sparkles className="w-4 h-4 text-purple-400" />
            </div>
            技能变化趋势
          </h3>
          <SkillTimeline data={data.dimensions_over_time} />
        </div>
      )}

      {/* Heatmap */}
      {data.dimensions_over_time.length > 0 && (
        <div className="glass-card rounded-xl p-5 mb-6 hover:border-white/15 transition-all duration-300">
          <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-500/15">
              <BarChart3 className="w-4 h-4 text-rose-400" />
            </div>
            维度热力图
          </h3>
          <DimensionHeatmap data={data.dimensions_over_time} />
        </div>
      )}

      {/* Session comparison */}
      <SessionComparison sessions={data.sessions} />
    </div>
  );
}
