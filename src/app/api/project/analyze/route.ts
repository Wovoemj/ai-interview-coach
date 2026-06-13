import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionStream } from "@/lib/llm";
import { projectAnalysisPrompt } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  const { projectId } = await request.json();

  if (!projectId) {
    return Response.json({ error: "请提供项目ID" }, { status: 400 });
  }

  const db = getDb();
  const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(projectId) as {
    id: number;
    name: string;
    file_tree: string;
    readme_content: string;
    key_files: string;
  } | undefined;

  if (!project) {
    return Response.json({ error: "项目不存在" }, { status: 404 });
  }

  try {
    const stream = chatCompletionStream(
      projectAnalysisPrompt(
        project.name,
        project.file_tree || "未知",
        project.readme_content || "",
        project.key_files || ""
      ),
      [{ role: "user", content: "请分析这个项目" }],
      { temperature: 0.3, max_tokens: 3000 }
    );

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
