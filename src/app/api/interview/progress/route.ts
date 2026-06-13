import getDb from "@/lib/db";

export async function GET() {
  const db = getDb();

  const sessions = db
    .prepare(
      `SELECT id, role, style, total_score, started_at, status,
        (SELECT COUNT(*) FROM interview_messages WHERE session_id = interview_sessions.id) as message_count
       FROM interview_sessions
       WHERE status = 'completed'
       ORDER BY started_at ASC`
    )
    .all() as {
    id: number;
    role: string;
    style: string;
    total_score: number;
    started_at: string;
    status: string;
    message_count: number;
  }[];

  // Compute per-session average score from messages
  const sessionsWithAvg = sessions.map((s) => {
    const avgRow = db
      .prepare(
        "SELECT AVG(score) as avg_score FROM interview_messages WHERE session_id = ? AND role = 'assistant' AND score IS NOT NULL"
      )
      .get(s.id) as { avg_score: number | null } | undefined;
    return {
      ...s,
      avg_score: avgRow?.avg_score || null,
    };
  });

  const scores = sessionsWithAvg.map((s) => s.total_score).filter((s) => s !== null) as number[];

  const overall = {
    total_interviews: sessionsWithAvg.length,
    avg_score: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
    best_score: scores.length > 0 ? Math.max(...scores) : 0,
    latest_score: scores.length > 0 ? scores[scores.length - 1] : 0,
    score_trend: scores,
  };

  // Dimension data from report_json
  const dimensionsOverTime = sessionsWithAvg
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

  return Response.json({
    sessions: sessionsWithAvg,
    overall,
    dimensions_over_time: dimensionsOverTime,
  });
}
