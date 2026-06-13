import getDb from "@/lib/db";

export async function GET() {
  const db = getDb();

  // All completed sessions
  const sessions = db
    .prepare(
      `SELECT id, role, style, total_score, started_at,
        (SELECT COUNT(*) FROM interview_messages WHERE session_id = interview_sessions.id) as message_count
       FROM interview_sessions WHERE status = 'completed' ORDER BY started_at ASC`
    )
    .all() as { id: number; role: string; style: string; total_score: number; started_at: string; message_count: number }[];

  if (sessions.length === 0) {
    return Response.json({
      dimension_trends: [],
      skill_radar: null,
      weakness_ranking: [],
      style_performance: [],
      improvement_rate: 0,
    });
  }

  // Dimension trends over time
  const dimensionTrends = sessions
    .filter((s) => s.total_score !== null)
    .map((s) => {
      const session = db.prepare("SELECT report_json FROM interview_sessions WHERE id = ?").get(s.id) as {
        report_json: string;
      } | undefined;
      let dims: Record<string, number> = {};
      if (session?.report_json) {
        try {
          const report = JSON.parse(session.report_json);
          if (report.dimensions) {
            for (const [key, val] of Object.entries(report.dimensions)) {
              dims[key] = (val as { score: number }).score;
            }
          }
        } catch {}
      }
      return { session_id: s.id, date: s.started_at, scores: dims };
    });

  // Skill radar: average of latest 3 sessions' dimensions
  const recentDims = dimensionTrends.slice(-3);
  const radar: Record<string, number> = {};
  if (recentDims.length > 0) {
    const dimKeys = Object.keys(recentDims[0].scores);
    for (const key of dimKeys) {
      const values = recentDims.map((d) => d.scores[key] || 0);
      radar[key] = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    }
  }

  // Weakness ranking: lowest dimension scores
  const allDimAverages: Record<string, { total: number; count: number }> = {};
  for (const dt of dimensionTrends) {
    for (const [key, val] of Object.entries(dt.scores)) {
      if (!allDimAverages[key]) allDimAverages[key] = { total: 0, count: 0 };
      allDimAverages[key].total += val;
      allDimAverages[key].count++;
    }
  }
  const weaknessRanking = Object.entries(allDimAverages)
    .map(([key, val]) => ({ dimension: key, avg_score: Math.round(val.total / val.count) }))
    .sort((a, b) => a.avg_score - b.avg_score);

  // Style performance
  const stylePerf: Record<string, { total: number; count: number }> = {};
  for (const s of sessions) {
    if (s.total_score !== null) {
      if (!stylePerf[s.style]) stylePerf[s.style] = { total: 0, count: 0 };
      stylePerf[s.style].total += s.total_score;
      stylePerf[s.style].count++;
    }
  }
  const stylePerformance = Object.entries(stylePerf).map(([style, val]) => ({
    style,
    avg_score: Math.round(val.total / val.count),
    count: val.count,
  }));

  // Improvement rate
  const scores = sessions.map((s) => s.total_score).filter((s) => s !== null) as number[];
  const improvementRate = scores.length >= 2
    ? Math.round(((scores[scores.length - 1] - scores[0]) / scores[0]) * 100)
    : 0;

  return Response.json({
    dimension_trends: dimensionTrends,
    skill_radar: radar,
    weakness_ranking: weaknessRanking,
    style_performance: stylePerformance,
    improvement_rate: improvementRate,
  });
}
