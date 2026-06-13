import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";
import { jdOptimizePrompt } from "@/lib/prompts";

interface JDOptimizeResult {
  optimized_text: string;
  changes_made: { section: string; original: string; improved: string; reason: string }[];
  keyword_additions: string[];
  highlight_adjustments: string[];
}

export async function POST(request: NextRequest) {
  try {
    const { resumeId, jdText, matchAnalysis } = await request.json();

    if (!resumeId || !jdText) {
      return Response.json({ error: "参数缺失" }, { status: 400 });
    }

    const db = getDb();
    const resume = db.prepare("SELECT raw_text FROM resumes WHERE id = ?").get(resumeId) as {
      raw_text: string;
    } | undefined;

    if (!resume?.raw_text) {
      return Response.json({ error: "简历内容为空" }, { status: 400 });
    }

    const result = await chatCompletionJson<JDOptimizeResult>(
      jdOptimizePrompt(resume.raw_text, jdText, matchAnalysis || ""),
      [{ role: "user", content: "请优化简历" }],
      { temperature: 0.3 }
    );

    // Save optimized version
    db.prepare("UPDATE resumes SET ai_optimized = ?, updated_at = datetime('now') WHERE id = ?").run(
      result.optimized_text,
      resumeId
    );

    return Response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "优化失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
