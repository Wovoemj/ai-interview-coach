import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";

interface PredictionResult {
  predicted_score: number;
  pass_probability: number;
  confidence: number;
  trend: "improving" | "stable" | "declining";
  strengths_trend: { dimension: string; trend: string; detail: string }[];
  recommendations: string[];
  estimated_interviews_to_target: number;
  target_score: number;
  summary: string;
}

export async function GET() {
  try {
    const db = getDb();

    // Get all completed sessions with scores
    const sessions = db.prepare(`
      SELECT id, total_score, started_at, report_json
      FROM interview_sessions
      WHERE status = 'completed' AND total_score IS NOT NULL
      ORDER BY started_at ASC
    `).all() as { id: number; total_score: number; started_at: string; report_json: string }[];

    if (sessions.length < 2) {
      return Response.json({
        predicted_score: sessions[0]?.total_score || 0,
        pass_probability: 0,
        confidence: 30,
        trend: "stable",
        strengths_trend: [],
        recommendations: ["需要至少完成 2 次面试才能生成预测"],
        estimated_interviews_to_target: 0,
        target_score: 80,
        summary: "数据不足，建议多进行几次面试",
      });
    }

    const scores = sessions.map((s) => s.total_score);
    const recentScores = scores.slice(-5);

    // Calculate trend
    const avgRecent = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
    const avgEarly = scores.slice(0, Math.max(1, Math.floor(scores.length / 2)));
    const avgEarlyVal = avgEarly.reduce((a, b) => a + b, 0) / avgEarly.length;

    let trend: "improving" | "stable" | "declining" = "stable";
    if (avgRecent - avgEarlyVal > 5) trend = "improving";
    else if (avgEarlyVal - avgRecent > 5) trend = "declining";

    // Linear regression for prediction
    const n = scores.length;
    const xMean = (n - 1) / 2;
    const yMean = scores.reduce((a, b) => a + b, 0) / n;
    let numerator = 0, denominator = 0;
    for (let i = 0; i < n; i++) {
      numerator += (i - xMean) * (scores[i] - yMean);
      denominator += (i - xMean) * (i - xMean);
    }
    const slope = denominator !== 0 ? numerator / denominator : 0;
    const intercept = yMean - slope * xMean;
    const predictedScore = Math.round(Math.max(0, Math.min(100, slope * n + intercept)));

    // Pass probability based on predicted score and trend
    const passProb = Math.round(Math.min(100, predictedScore * (trend === "improving" ? 1.1 : trend === "declining" ? 0.9 : 1)));

    // Estimate interviews to reach target (80)
    const target = 80;
    const interviewsNeeded = slope > 0 ? Math.max(0, Math.ceil((target - predictedScore) / slope)) : -1;

    // Dimension trends
    const dimTrends: { dimension: string; trend: string; detail: string }[] = [];
    const dimLabels: Record<string, string> = {
      technical_knowledge: "技术知识",
      problem_solving: "问题解决",
      communication: "沟通表达",
      project_depth: "项目理解",
      system_design: "系统设计",
    };

    if (sessions.length >= 2) {
      const latestDims = sessions[sessions.length - 1].report_json ? JSON.parse(sessions[sessions.length - 1].report_json)?.dimensions || {} : {};
      const firstDims = sessions[0].report_json ? JSON.parse(sessions[0].report_json)?.dimensions || {} : {};

      for (const [key, label] of Object.entries(dimLabels)) {
        const latest = latestDims[key]?.score || 0;
        const first = firstDims[key]?.score || 0;
        const diff = latest - first;
        dimTrends.push({
          dimension: label,
          trend: diff > 5 ? "↑ 提升" : diff < -5 ? "↓ 下降" : "→ 稳定",
          detail: `${first} → ${latest} (${diff > 0 ? "+" : ""}${diff})`,
        });
      }
    }

    return Response.json({
      predicted_score: predictedScore,
      pass_probability: passProb,
      confidence: Math.min(95, 30 + sessions.length * 10),
      trend,
      strengths_trend: dimTrends,
      recommendations: generateRecommendations(trend, predictedScore, dimTrends),
      estimated_interviews_to_target: interviewsNeeded,
      target_score: target,
      summary: trend === "improving"
        ? `你的表现呈上升趋势，预计再练习 ${interviewsNeeded > 0 ? interviewsNeeded : "几次"} 次可达到目标分数`
        : trend === "declining"
        ? "近期表现有所下滑，建议回顾薄弱点并针对性练习"
        : "表现稳定，建议尝试更高难度的面试风格",
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "预测失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}

function generateRecommendations(trend: string, score: number, dimTrends: { dimension: string; trend: string }[]): string[] {
  const recs: string[] = [];

  if (trend === "declining") {
    recs.push("建议暂停高强度练习，回顾之前的薄弱点");
  }

  const declining = dimTrends.filter((d) => d.trend.includes("下降"));
  if (declining.length > 0) {
    recs.push(`重点加强: ${declining.map((d) => d.dimension).join("、")}`);
  }

  if (score < 60) {
    recs.push("建议从温柔鼓励型面试开始，建立信心");
  } else if (score < 80) {
    recs.push("可以尝试技术深挖型面试，提升技术深度");
  } else {
    recs.push("表现优秀！建议挑战高压面试，锻炼抗压能力");
  }

  return recs;
}
