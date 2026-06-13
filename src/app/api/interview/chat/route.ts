import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { getLlmClient, getModel, chatCompletionJson } from "@/lib/llm";
import { interviewSystemPrompt, scoringPrompt } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  const { sessionId, messages } = await request.json();

  if (!sessionId || !messages) {
    return Response.json({ error: "参数缺失" }, { status: 400 });
  }

  const db = getDb();
  const session = db.prepare("SELECT * FROM interview_sessions WHERE id = ?").get(sessionId) as {
    id: number;
    resume_id: number | null;
    project_id: number | null;
    style: string;
    role: string;
    language: string;
  } | undefined;

  if (!session) {
    return Response.json({ error: "面试场次不存在" }, { status: 404 });
  }

  // Build context
  let resumeSummary = "";
  if (session.resume_id) {
    const resume = db.prepare("SELECT raw_text, ai_analysis FROM resumes WHERE id = ?").get(session.resume_id) as {
      raw_text: string;
      ai_analysis: string;
    } | undefined;
    if (resume) {
      resumeSummary = resume.ai_analysis
        ? `简历分析结果: ${resume.ai_analysis}`
        : resume.raw_text?.slice(0, 2000) || "";
    }
  }

  let projectSummary = "";
  if (session.project_id) {
    const project = db.prepare("SELECT ai_analysis, readme_content FROM projects WHERE id = ?").get(session.project_id) as {
      ai_analysis: string;
      readme_content: string;
    } | undefined;
    if (project) {
      projectSummary = project.ai_analysis
        ? `项目分析: ${project.ai_analysis}`
        : project.readme_content?.slice(0, 2000) || "";
    }
  }

  const systemPrompt = interviewSystemPrompt(
    session.role,
    resumeSummary,
    projectSummary,
    session.style,
    session.language || "zh"
  );

  // Extract messages and find the last Q&A pair for scoring
  const lastUserMsg = messages[messages.length - 1];
  // The AI's last question is the second-to-last assistant message in the history
  const lastAssistantQuestion = [...messages].reverse().find((m) => m.role === "assistant");

  if (lastUserMsg?.role === "user") {
    db.prepare("INSERT INTO interview_messages (session_id, role, content) VALUES (?, 'user', ?)").run(
      sessionId,
      lastUserMsg.content
    );
  }

  const chatHistory = messages.map((m: { role: string; content: string }) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const encoder = new TextEncoder();
  let capturedResponse = "";

  // Create the LLM stream iterator
  const client = getLlmClient();
  const model = getModel();
  const llmStream = await client.chat.completions.create({
    model,
    temperature: 0.7,
    max_tokens: 4096,
    stream: true,
    messages: [{ role: "system", content: systemPrompt }, ...chatHistory],
  });

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of llmStream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            capturedResponse += content;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: "content", data: content })}\n\n`)
            );
          }
        }

        // Save assistant response to DB
        if (capturedResponse) {
          const insertResult = db.prepare(
            "INSERT INTO interview_messages (session_id, role, content) VALUES (?, 'assistant', ?)"
          ).run(sessionId, capturedResponse);
          const msgId = insertResult.lastInsertRowid;

          // Score the user's answer against the AI's previous question (fire and forget)
          // Correct semantics: question = AI's last question, answer = user's latest answer
          if (lastUserMsg?.role === "user" && lastAssistantQuestion?.content) {
            chatCompletionJson<{ score: number; feedback: string }>(
              scoringPrompt(lastAssistantQuestion.content, lastUserMsg.content, session.role),
              [{ role: "user", content: "请评分" }],
              { temperature: 0.1 }
            ).then((result) => {
              // Attach score to the USER's message (not the AI's response)
              // Find the user message record and update it
              const userMsgRow = db.prepare(
                "SELECT id FROM interview_messages WHERE session_id = ? AND role = 'user' ORDER BY id DESC LIMIT 1"
              ).get(sessionId) as { id: number } | undefined;
              if (userMsgRow) {
                db.prepare("UPDATE interview_messages SET score = ? WHERE id = ?").run(
                  result.score,
                  userMsgRow.id
                );
              }
            }).catch(() => {});
          }
        }

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
        controller.close();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "error", data: errMsg })}\n\n`)
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
