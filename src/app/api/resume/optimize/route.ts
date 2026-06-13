import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";
import { resumeOptimizePrompt } from "@/lib/prompts";
import type { ResumeOptimization } from "@/types";

export async function POST(request: NextRequest) {
  const { resumeId } = await request.json();

  if (!resumeId) {
    return Response.json({ error: "请提供简历ID" }, { status: 400 });
  }

  const db = getDb();
  const resume = db.prepare("SELECT * FROM resumes WHERE id = ?").get(resumeId) as {
    id: number;
    raw_text: string;
    ai_analysis: string;
  } | undefined;

  if (!resume) {
    return Response.json({ error: "简历不存在" }, { status: 404 });
  }

  if (!resume.ai_analysis) {
    return Response.json({ error: "请先分析简历" }, { status: 400 });
  }

  if (!resume.raw_text) {
    return Response.json({ error: "简历无文本内容" }, { status: 400 });
  }

  try {
    const result = await chatCompletionJson<ResumeOptimization>(
      resumeOptimizePrompt(resume.raw_text, resume.ai_analysis),
      [{ role: "user", content: "请优化这份简历" }],
      { temperature: 0.5 }
    );

    db.prepare("UPDATE resumes SET ai_optimized = ?, updated_at = datetime('now') WHERE id = ?").run(
      JSON.stringify(result),
      resumeId
    );

    return Response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "优化失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
