import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";

interface DeepATSResult {
  industry: string;
  seniority_level: string;
  ats_score: number;
  pass_probability: number;
  keyword_coverage: number;
  format_score: number;
  content_quality: number;
  sections_found: string[];
  sections_missing: string[];
  keyword_hits: { keyword: string; found: boolean; importance: string; category: string }[];
  format_issues: { issue: string; severity: string; fix: string; line_hint: string }[];
  content_gaps: { area: string; severity: string; suggestion: string }[];
  quick_wins: { action: string; impact: string; effort: string }[];
  competitive_analysis: {
    strengths_vs_peers: string[];
    weaknesses_vs_peers: string[];
    unique_selling_points: string[];
  };
  optimized_excerpt: string;
  summary: string;
  grade: "A+" | "A" | "B+" | "B" | "C+" | "C" | "D";
}

export async function POST(request: NextRequest) {
  try {
    const { resumeId, targetRole, industry } = await request.json();

    if (!resumeId) {
      return Response.json({ error: "参数缺失" }, { status: 400 });
    }

    const db = getDb();
    const resume = db.prepare("SELECT raw_text FROM resumes WHERE id = ?").get(resumeId) as {
      raw_text: string;
    } | undefined;

    if (!resume?.raw_text) {
      return Response.json({ error: "简历内容为空" }, { status: 400 });
    }

    const roleHint = targetRole ? `\n目标岗位：${targetRole}` : "";
    const industryHint = industry ? `\n目标行业：${industry}` : "";

    const result = await chatCompletionJson<DeepATSResult>(
      `你是一位资深HR和ATS系统专家。请对以下简历进行企业级深度扫描。

简历内容：
${resume.raw_text}
${roleHint}${industryHint}

请返回严格的JSON格式：
{
  "industry": "识别的行业领域",
  "seniority_level": "识别的级别（初级/中级/高级/资深/专家）",
  "ats_score": 0-100,
  "pass_probability": 0-100,
  "keyword_coverage": 0-100,
  "format_score": 0-100,
  "content_quality": 0-100,
  "sections_found": ["已检测到的板块"],
  "sections_missing": ["缺失的板块"],
  "keyword_hits": [
    { "keyword": "关键词", "found": true/false, "importance": "critical/important/nice-to-have", "category": "技术/软技能/行业/工具" }
  ],
  "format_issues": [
    { "issue": "格式问题", "severity": "high/medium/low", "fix": "修复建议", "line_hint": "大概位置" }
  ],
  "content_gaps": [
    { "area": "内容缺失领域", "severity": "high/medium/low", "suggestion": "补充建议" }
  ],
  "quick_wins": [
    { "action": "具体行动", "impact": "预期影响", "effort": "投入程度(低/中/高)" }
  ],
  "competitive_analysis": {
    "strengths_vs_peers": ["相比同行的优势"],
    "weaknesses_vs_peers": ["相比同行的劣势"],
    "unique_selling_points": ["独特卖点"]
  },
  "optimized_excerpt": "简历中一段话的优化示例（保持原意，提升表达）",
  "summary": "一句话总结",
  "grade": "A+/A/B+/B/C+/C/D"
}

评分标准：
- 格式规范性（ATS可读性、结构清晰度）
- 关键词密度（技术栈、工具、方法论覆盖率）
- 内容深度（量化成果、项目细节、技术深度）
- 竞争力（与同级别候选人的差异化）
- 行业匹配度（是否符合目标行业期望）`,
      [{ role: "user", content: "请进行深度ATS扫描" }],
      { temperature: 0.2 }
    );

    return Response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "分析失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
