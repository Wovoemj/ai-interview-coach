import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionStream } from "@/lib/llm";
import { jdRecommendPrompt } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  try {
    const { resumeId } = await request.json();

    if (!resumeId) {
      return Response.json({ error: "参数缺失：需要 resumeId" }, { status: 400 });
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
      return Response.json({ error: "简历内容为空，无法推荐" }, { status: 400 });
    }

    // 使用流式响应
    const stream = chatCompletionStream(
      jdRecommendPrompt(resumeText),
      [{ role: "user", content: "请根据简历推荐适合的岗位" }],
      { temperature: 0.3, max_tokens: 3000 }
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
    const msg = error instanceof Error ? error.message : "推荐失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
