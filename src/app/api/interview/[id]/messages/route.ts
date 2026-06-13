import getDb from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  const session = db.prepare("SELECT id FROM interview_sessions WHERE id = ?").get(id);

  if (!session) {
    return Response.json({ error: "面试场次不存在" }, { status: 404 });
  }

  const messages = db
    .prepare("SELECT role, content, score FROM interview_messages WHERE session_id = ? ORDER BY id ASC")
    .all(id) as { role: string; content: string; score: number | null }[];

  // Normalize: score=0 means no score
  const normalized = messages.map((m) => ({
    ...m,
    score: m.score && m.score > 0 ? m.score : null,
  }));

  return Response.json(normalized);
}
