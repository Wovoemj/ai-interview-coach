import { NextRequest } from "next/server";
import getDb from "@/lib/db";

export async function POST(request: NextRequest) {
  const { resumeId, projectId, style, role, language, timePerQuestion, totalTimeLimit } = await request.json();

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO interview_sessions (resume_id, project_id, style, role, status, language, time_per_question, total_time_limit)
       VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`
    )
    .run(
      resumeId || null,
      projectId || null,
      style || "gentle",
      role || "全栈工程师",
      language || "zh",
      timePerQuestion || null,
      totalTimeLimit || null
    );

  return Response.json({ id: result.lastInsertRowid });
}
