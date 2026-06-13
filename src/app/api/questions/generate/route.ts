import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";
import { questionGeneratePrompt } from "@/lib/prompts";

interface GeneratedQuestion {
  question_text: string;
  answer_text: string;
  explanation: string;
  category: string;
  difficulty: string;
  tags: string[];
}

export async function POST(request: NextRequest) {
  try {
    const { company, role, category, difficulty, count = 5, projectId } = await request.json();
    const safeCount = Math.max(1, Math.min(20, Number(count) || 5));

    let projectContext = "";
    if (projectId) {
      const db = getDb();
      const project = db.prepare("SELECT ai_analysis, readme_content FROM projects WHERE id = ?").get(projectId) as {
        ai_analysis: string;
        readme_content: string;
      } | undefined;
      if (project) {
        projectContext = project.ai_analysis || project.readme_content?.slice(0, 3000) || "";
      }
    }

    const result = await chatCompletionJson<{ questions: GeneratedQuestion[] }>(
      questionGeneratePrompt(company || "", role || "", category || "", difficulty || "medium", safeCount, projectContext || undefined),
      [{ role: "user", content: `请生成${safeCount}道面试题` }],
      { temperature: 0.4 }
    );

    const db = getDb();
    const insert = db.prepare(
      "INSERT INTO questions (company, role, category, difficulty, question_text, answer_text, explanation, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );

    const savedIds: number[] = [];
    const insertMany = db.transaction((questions: GeneratedQuestion[]) => {
      for (const q of questions) {
        const r = insert.run(
          company || "",
          role || "",
          q.category || category || "",
          q.difficulty || difficulty || "medium",
          q.question_text,
          q.answer_text,
          q.explanation,
          JSON.stringify(q.tags || [])
        );
        savedIds.push(Number(r.lastInsertRowid));
      }
    });

    insertMany(result.questions || []);

    // Return saved questions
    if (savedIds.length === 0) {
      return Response.json([]);
    }
    const saved = db.prepare(`SELECT * FROM questions WHERE id IN (${savedIds.map(() => "?").join(",")})`).all(...savedIds);
    return Response.json(saved);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "生成失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
