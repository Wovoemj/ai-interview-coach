import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionStream } from "@/lib/llm";
import { jdAnalysisPrompt } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  try {
    const { resumeId, jdText, jdUrl } = await request.json();

    if (!resumeId || !jdText) {
      return Response.json({ error: "参数缺失：需要 resumeId 和 jdText" }, { status: 400 });
    }

    const db = getDb();
    const resume = db.prepare("SELECT raw_text, ai_analysis FROM resumes WHERE id = ?").get(resumeId) as {
      raw_text: string;
      ai_analysis: string;
    } | undefined;

    if (!resume) {
      return Response.json({ error: "简历不存在" }, { status: 404 });
    }

    const resumeText = resume.ai_analysis
      ? `简历分析结果: ${resume.ai_analysis}\n\n原始简历:\n${resume.raw_text || ""}`
      : resume.raw_text || "";

    if (!resumeText.trim()) {
      return Response.json({ error: "简历内容为空，无法分析" }, { status: 400 });
    }

    // 使用流式响应
    const stream = chatCompletionStream(
      jdAnalysisPrompt(resumeText, jdText),
      [{ role: "user", content: "请进行匹配分析" }],
      { temperature: 0.2, max_tokens: 3000 }
    );

    // 返回SSE响应
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "分析失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
