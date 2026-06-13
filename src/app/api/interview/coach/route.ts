import { NextRequest } from "next/server";
import { chatCompletionJson } from "@/lib/llm";

interface CoachFeedback {
  quality_score: number;
  strengths: string[];
  improvements: string[];
  follow_up_hint: string;
  keyword_missing: string[];
}

export async function POST(request: NextRequest) {
  try {
    const { question, answer, role } = await request.json();

    if (!question || !answer) {
      return Response.json({ error: "参数缺失" }, { status: 400 });
    }

    const result = await chatCompletionJson<CoachFeedback>(
      `你是一位专业的面试教练。请实时分析候选人的回答质量，给出简洁的即时反馈。

面试问题：${question}
候选人回答：${answer}
目标岗位：${role || "技术岗"}

请返回JSON：
{
  "quality_score": 1-10,
  "strengths": ["回答亮点（最多2条）"],
  "improvements": ["改进建议（最多2条，简洁有力）"],
  "follow_up_hint": "面试官可能追问的方向（一句话）",
  "keyword_missing": ["回答中遗漏的关键技术词"]
}

要求：反馈要简洁、直接、有行动指导性。不要长篇大论。`,
      [{ role: "user", content: "请实时反馈" }],
      { temperature: 0.2 }
    );

    return Response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "分析失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
