import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";
import { interviewReportPrompt } from "@/lib/prompts";
import type { InterviewReport } from "@/types";

export async function POST(request: NextRequest) {
  const { sessionId } = await request.json();

  if (!sessionId) {
    return Response.json({ error: "请提供面试场次ID" }, { status: 400 });
  }

  const db = getDb();
  const session = db.prepare("SELECT * FROM interview_sessions WHERE id = ?").get(sessionId) as {
    id: number;
    role: string;
    style: string;
    status: string;
  } | undefined;

  if (!session) {
    return Response.json({ error: "面试场次不存在" }, { status: 404 });
  }

  if (session.status === "completed") {
    return Response.json({ error: "该场面试已结束" }, { status: 400 });
  }

  // Get all messages
  const messages = db
    .prepare("SELECT * FROM interview_messages WHERE session_id = ? ORDER BY created_at")
    .all(sessionId) as { role: string; content: string; score: number | null }[];

  if (messages.length === 0) {
    return Response.json({ error: "面试还没有开始" }, { status: 400 });
  }

  // Check if there are user responses
  const userMessages = messages.filter((m) => m.role === "user");
  if (userMessages.length === 0) {
    return Response.json({ error: "请先回答至少一个问题再结束面试", hasNoAnswers: true }, { status: 400 });
  }

  const fullConversation = messages
    .map((m) => `${m.role === "user" ? "候选人" : "面试官"}: ${m.content}`)
    .join("\n\n");

  const scores = messages
    .filter((m) => m.score !== null)
    .map((m) => `${m.score}`)
    .join(", ");

  try {
    const report = await chatCompletionJson<InterviewReport>(
      interviewReportPrompt(session.role, session.style, fullConversation, scores || "暂无评分"),
      [{ role: "user", content: "请生成面试评估报告" }],
      { temperature: 0.3 }
    );

    // Update session
    db.prepare(
      "UPDATE interview_sessions SET status = 'completed', ended_at = datetime('now'), total_score = ?, report_json = ? WHERE id = ?"
    ).run(report.overall_score, JSON.stringify(report), sessionId);

    return Response.json(report);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "评分失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
