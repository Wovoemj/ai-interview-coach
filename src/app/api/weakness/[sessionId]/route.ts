import getDb from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const db = getDb();
  const report = db.prepare("SELECT * FROM weakness_reports WHERE session_id = ?").get(sessionId);

  if (!report) {
    return Response.json({ error: "未找到薄弱点报告" }, { status: 404 });
  }

  return Response.json(report);
}
