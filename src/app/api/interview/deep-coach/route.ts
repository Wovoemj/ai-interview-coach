import { NextRequest } from "next/server";
import { chatCompletionJson } from "@/lib/llm";

interface DeepCoachResult {
  star_analysis: {
    situation: { present: boolean; quality: string; suggestion: string };
    task: { present: boolean; quality: string; suggestion: string };
    action: { present: boolean; quality: string; suggestion: string };
    result: { present: boolean; quality: string; suggestion: string };
  };
  confidence_score: number;
  speaking_pace: string;
  structure_score: number;
  improved_answer: string;
  answer_template: string;
  key_points_hit: string[];
  key_points_missed: string[];
  one_line_feedback: string;
}

export async function POST(request: NextRequest) {
  try {
    const { question, answer, role, language } = await request.json();

    if (!question || !answer) {
      return Response.json({ error: "参数缺失" }, { status: 400 });
    }

    const langHint = language === "en" ? "Please respond in English." : "请用中文回答。";

    const result = await chatCompletionJson<DeepCoachResult>(
      `你是一位顶级面试教练。请对候选人的回答进行深度 STAR 方法分析和全面评估。

面试问题：${question}
候选人回答：${answer}
目标岗位：${role || "技术岗"}
${langHint}

请返回严格的JSON格式：
{
  "star_analysis": {
    "situation": { "present": true/false, "quality": "好/一般/差", "suggestion": "改进建议" },
    "task": { "present": true/false, "quality": "好/一般/差", "suggestion": "改进建议" },
    "action": { "present": true/false, "quality": "好/一般/差", "suggestion": "改进建议" },
    "result": { "present": true/false, "quality": "好/一般/差", "suggestion": "改进建议" }
  },
  "confidence_score": 0-100,
  "speaking_pace": "偏快/适中/偏慢",
  "structure_score": 0-100,
  "improved_answer": "基于候选人回答的改进版本（保持核心内容，优化结构和表达）",
  "answer_template": "该问题的标准STAR回答模板",
  "key_points_hit": ["回答中命中"],
  "key_points_missed": ["回答中遗漏"],
  "one_line_feedback": "一句话核心反馈"
}

分析维度：
1. STAR方法：Situation(情境)、Task(任务)、Action(行动)、Result(结果) 各部分是否完整
2. 自信度：回答的确定性和专业感
3. 结构化：回答的逻辑性和条理性
4. 改进版本：保留候选人的真实经历，优化表达方式
5. 关键点：技术面试中应该覆盖的关键知识点`,
      [{ role: "user", content: "请深度分析" }],
      { temperature: 0.3 }
    );

    return Response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "分析失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
