import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { chatCompletionJson } from "@/lib/llm";

interface ATSResult {
  ats_score: number;
  pass_probability: number;
  keyword_coverage: number;
  format_score: number;
  sections_found: string[];
  sections_missing: string[];
  keyword_hits: { keyword: string; found: boolean; importance: string }[];
  critical_issues: { issue: string; fix: string }[];
  quick_wins: string[];
  summary: string;
}

export async function POST(request: NextRequest) {
  try {
    const { resumeId, targetRole } = await request.json();

    if (!resumeId) {
      return Response.json({ error: "参数缺失" }, { status: 400 });
    }

    const db = getDb();
    const resume = db.prepare("SELECT raw_text, ai_analysis FROM resumes WHERE id = ?").get(resumeId) as {
      raw_text: string;
      ai_analysis: string;
    } | undefined;

    if (!resume?.raw_text) {
      return Response.json({ error: "简历内容为空" }, { status: 400 });
    }

    const roleHint = targetRole ? `\n目标岗位：${targetRole}` : "";

    const result = await chatCompletionJson<ATSResult>(
      `你是一位 ATS（Applicant Tracking System）模拟器专家。请模拟企业级 ATS 系统对以下简历进行深度扫描和评分。

简历内容：
${resume.raw_text}
${roleHint}

请返回严格的JSON格式：
{
  "ats_score": 0-100,
  "pass_probability": 0-100,
  "keyword_coverage": 0-100,
  "format_score": 0-100,
  "sections_found": ["已检测到的简历板块"],
  "sections_missing": ["缺失的简历板块"],
  "keyword_hits": [
    {
      "keyword": "关键词",
      "found": true/false,
      "importance": "critical/important/nice-to-have"
    }
  ],
  "critical_issues": [
    {
      "issue": "严重问题描述",
      "fix": "修复建议"
    }
  ],
  "quick_wins": ["可以快速提升 ATS 评分的改动"],
  "summary": "一句话总结ATS通过率"
}

评分维度：
- 格式规范性（是否可被ATS解析）
- 关键词密度（技术栈、工具、方法论）
- 结构完整性（各板块是否齐全）
- 量化成果（数字、百分比）
- 简洁度（是否过于冗长）`,
      [{ role: "user", content: "请进行ATS扫描" }],
      { temperature: 0.2 }
    );

    return Response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "分析失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
