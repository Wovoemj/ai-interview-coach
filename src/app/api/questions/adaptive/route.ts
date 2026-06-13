import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";

interface AdaptiveQuestion {
  question_text: string;
  answer_text: string;
  explanation: string;
  category: string;
  difficulty: string;
  tags: string[];
  reason: string;
}

export async function POST(request: NextRequest) {
  try {
    const { role, weakCategories, recentScores, count = 3 } = await request.json();

    const db = getDb();

    // Get recent wrong answers for context
    const recentWrong = db.prepare(
      `SELECT question_text, answer_text, explanation FROM questions
       WHERE id IN (SELECT question_id FROM question_attempts WHERE is_correct = 0 ORDER BY attempted_at DESC LIMIT 5)`
    ).all() as { question_text: string; answer_text: string; explanation: string }[];

    // Get answered question IDs to avoid repeats
    const answeredIds = db.prepare(
      "SELECT question_id FROM question_attempts"
    ).all() as { question_id: number }[];
    const excludeIds = answeredIds.map((r) => r.question_id);

    const weakHint = weakCategories?.length
      ? `\n候选人薄弱领域：${weakCategories.join("、")}`
      : "";

    const scoreHint = recentScores?.length
      ? `\n最近答题正确率：${Math.round((recentScores.filter((s: boolean) => s).length / recentScores.length) * 100)}%`
      : "";

    const wrongHint = recentWrong.length > 0
      ? `\n最近答错的题目（不要重复出类似题，请出同类型的变体加深理解）：\n${recentWrong.map((w) => `- ${w.question_text}`).join("\n")}`
      : "";

    const result = await chatCompletionJson<{ questions: AdaptiveQuestion[] }>(
      `你是一位自适应学习系统。请根据候选人的学习历史和薄弱点，智能生成下一批练习题。

目标岗位：${role || "技术岗"}
${weakHint}${scoreHint}${wrongHint}

自适应策略：
1. 如果正确率高(>80%)，提升难度
2. 如果正确率低(<60%)，降低难度，巩固基础
3. 优先针对薄弱领域出题
4. 避免重复已做过的题
5. 每道题说明为什么选这道题（reason字段）

请返回JSON：
{
  "questions": [
    {
      "question_text": "题目",
      "answer_text": "参考答案",
      "explanation": "解析",
      "category": "分类",
      "difficulty": "easy/medium/hard",
      "tags": ["标签"],
      "reason": "选择这道题的原因"
    }
  ]
}`,
      [{ role: "user", content: `请生成${count}道自适应练习题` }],
      { temperature: 0.4 }
    );

    // Save generated questions
    const insert = db.prepare(
      "INSERT INTO questions (company, role, category, difficulty, question_text, answer_text, explanation, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    const savedIds: number[] = [];
    for (const q of result.questions || []) {
      const r = insert.run("", role || "", q.category, q.difficulty, q.question_text, q.answer_text, q.explanation, JSON.stringify(q.tags || []));
      savedIds.push(Number(r.lastInsertRowid));
    }

    if (savedIds.length === 0) {
      return Response.json({ questions: [], strategy: "无可用题目" });
    }

    const saved = db.prepare(`SELECT * FROM questions WHERE id IN (${savedIds.map(() => "?").join(",")})`).all(...savedIds);

    return Response.json({ questions: saved, strategy: result.questions?.[0]?.reason || "自适应出题" });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "生成失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
