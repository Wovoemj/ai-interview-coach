import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionStream } from "@/lib/llm";
import { resumeAnalysisPrompt } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  const { resumeId } = await request.json();

  if (!resumeId) {
    return Response.json({ error: "请提供简历ID" }, { status: 400 });
  }

  const db = getDb();
  const resume = db.prepare("SELECT * FROM resumes WHERE id = ?").get(resumeId) as {
    id: number;
    raw_text: string;
    file_type: string;
  } | undefined;

  if (!resume) {
    return Response.json({ error: "简历不存在" }, { status: 404 });
  }

  if (!resume.raw_text || resume.raw_text === "[图片简历 - 将通过AI视觉能力分析]") {
    return Response.json({ error: "该简历暂无可分析的文本内容" }, { status: 400 });
  }

  try {
    // 使用流式响应
    const stream = chatCompletionStream(
      resumeAnalysisPrompt(resume.raw_text),
      [{ role: "user", content: "请分析这份简历" }],
      { temperature: 0.3, max_tokens: 4096 }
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
    const msg = error instanceof Error ? error.message : "AI分析失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
