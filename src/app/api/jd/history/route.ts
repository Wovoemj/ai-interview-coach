import getDb from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const records = db.prepare(
      "SELECT id, resume_id, jd_text, jd_url, match_score, created_at FROM jd_analyses ORDER BY created_at DESC"
    ).all();
    return Response.json(records);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "查询失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
