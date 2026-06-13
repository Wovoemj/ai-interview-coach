import getDb from "@/lib/db";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  const session = db.prepare("SELECT id FROM interview_sessions WHERE id = ?").get(id);

  if (!session) {
    return Response.json({ error: "面试场次不存在" }, { status: 404 });
  }

  // Delete in order: children first
  db.prepare("DELETE FROM interview_messages WHERE session_id = ?").run(id);
  db.prepare("DELETE FROM weakness_reports WHERE session_id = ?").run(id);
  db.prepare("DELETE FROM interview_sessions WHERE id = ?").run(id);

  return Response.json({ ok: true });
}
