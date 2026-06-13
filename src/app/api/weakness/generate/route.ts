import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";
import { weaknessAnalysisPrompt } from "@/lib/prompts";

interface WeaknessResult {
  weaknesses: { category: string; severity: number; description: string; evidence: string; impact: string }[];
  learning_plan: { topic: string; priority: string; resources: { type: string; title: string; url: string }[]; estimated_hours: number; key_concepts: string[] }[];
  practice_quizzes: { question: string; options: string[]; correct_answer: string; explanation: string; related_weakness: string; difficulty: string }[];
}

export async function POST(request: NextRequest) {
  const { sessionId } = await request.json();

  if (!sessionId) {
    return Response.json({ error: "请提供面试场次ID" }, { status: 400 });
  }

  const db = getDb();

  // Check if weakness report already exists
  const existing = db.prepare("SELECT * FROM weakness_reports WHERE session_id = ?").get(sessionId);
  if (existing) {
    return Response.json(existing);
  }

  const session = db.prepare("SELECT * FROM interview_sessions WHERE id = ?").get(sessionId) as {
    id: number;
    status: string;
    report_json: string;
  } | undefined;

  if (!session) {
    return Response.json({ error: "面试场次不存在" }, { status: 404 });
  }

  if (session.status !== "completed") {
    return Response.json({ error: "请先完成面试" }, { status: 400 });
  }

  const messages = db
    .prepare("SELECT * FROM interview_messages WHERE session_id = ? ORDER BY created_at")
    .all(sessionId) as { role: string; content: string; score: number | null }[];

  const fullConversation = messages
    .map((m) => `${m.role === "user" ? "候选人" : "面试官"}: ${m.content}`)
    .join("\n\n");

  const scores = messages
    .filter((m) => m.score !== null)
    .map((m) => `${m.score}`)
    .join(", ");

  try {
    const result = await chatCompletionJson<WeaknessResult>(
      weaknessAnalysisPrompt(fullConversation, scores, session.report_json || ""),
      [{ role: "user", content: "请分析薄弱点" }],
      { temperature: 0.3 }
    );

    const insertResult = db
      .prepare(
        "INSERT INTO weakness_reports (session_id, weaknesses, learning_plan, practice_quizzes) VALUES (?, ?, ?, ?)"
      )
      .run(sessionId, JSON.stringify(result.weaknesses), JSON.stringify(result.learning_plan), JSON.stringify(result.practice_quizzes));

    return Response.json({
      id: insertResult.lastInsertRowid,
      session_id: sessionId,
      weaknesses: result.weaknesses,
      learning_plan: result.learning_plan,
      practice_quizzes: result.practice_quizzes,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "分析失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
