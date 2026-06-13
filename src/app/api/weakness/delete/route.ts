import { NextRequest } from "next/server";
import getDb from "@/lib/db";

export async function POST(request: NextRequest) {
  const { sessionId } = await request.json();

  if (!sessionId) {
    return Response.json({ error: "请提供面试场次ID" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM weakness_reports WHERE session_id = ?").run(sessionId);
  return Response.json({ ok: true });
}
