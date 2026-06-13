import { NextRequest } from "next/server";
import getDb from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();

    if (!sessionId) {
      return Response.json({ error: "参数缺失" }, { status: 400 });
    }

    const db = getDb();
    const session = db.prepare("SELECT * FROM interview_sessions WHERE id = ?").get(sessionId) as any;
    if (!session) {
      return Response.json({ error: "面试场次不存在" }, { status: 404 });
    }

    const messages = db.prepare(
      "SELECT role, content, score FROM interview_messages WHERE session_id = ? ORDER BY created_at"
    ).all(sessionId) as { role: string; content: string; score: number | null }[];

    const report = session.report_json ? JSON.parse(session.report_json) : null;

    // Generate HTML report
    const html = generateReportHTML(session, messages, report);

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `attachment; filename="interview-report-${sessionId}.html"`,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "导出失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}

function generateReportHTML(session: any, messages: any[], report: any): string {
  const dims = report?.dimensions || {};
  const dimLabels: Record<string, string> = {
    technical_knowledge: "技术知识",
    problem_solving: "问题解决",
    communication: "沟通表达",
    project_depth: "项目理解",
    system_design: "系统设计",
  };

  const conversationHTML = messages
    .map((m) => {
      const role = m.role === "user" ? "候选人" : "面试官";
      const color = m.role === "user" ? "#6366f1" : "#10b981";
      return `<div style="margin-bottom:12px;"><span style="color:${color};font-weight:600;">${role}:</span><div style="margin-left:8px;color:#d1d5db;white-space:pre-wrap;">${m.content.replace(/<<<END>>>/g, "")}</div>${m.score ? `<div style="font-size:12px;color:#9ca3af;margin-top:4px;">评分: ${m.score}/10</div>` : ""}</div>`;
    })
    .join("");

  const dimsHTML = Object.entries(dims)
    .map(
      ([key, val]: [string, any]) => `
      <div style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <span style="color:#9ca3af;font-size:13px;">${dimLabels[key] || key}</span>
          <span style="color:white;font-size:13px;font-weight:600;">${val.score}</span>
        </div>
        <div style="background:#1e293b;border-radius:4px;height:6px;">
          <div style="background:${val.score >= 80 ? "#22c55e" : val.score >= 60 ? "#eab308" : "#ef4444"};height:6px;border-radius:4px;width:${val.score}%;"></div>
        </div>
        <div style="color:#6b7280;font-size:11px;margin-top:2px;">${val.comment}</div>
      </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>面试报告 - ${session.role}</title>
<style>
  body { background: #0a0a0f; color: #e2e8f0; font-family: system-ui, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
  h1 { font-size: 24px; margin-bottom: 8px; }
  h2 { font-size: 16px; color: #9ca3af; margin: 24px 0 12px; border-bottom: 1px solid #1e293b; padding-bottom: 8px; }
  .grade { display: inline-block; font-size: 28px; font-weight: bold; padding: 4px 16px; border-radius: 8px; }
  .score { font-size: 48px; font-weight: bold; }
  .summary { background: #111827; border-radius: 8px; padding: 16px; margin: 16px 0; }
</style>
</head>
<body>
<h1>AI 面试评估报告</h1>
<p style="color:#6b7280;">岗位: ${session.role} | 风格: ${session.style} | 日期: ${new Date(session.started_at).toLocaleDateString("zh-CN")}</p>

<div style="display:flex;align-items:center;gap:24px;margin:24px 0;">
  <div>
    <div class="score" style="color:${report?.overall_score >= 80 ? "#22c55e" : report?.overall_score >= 60 ? "#eab308" : "#ef4444"}">${report?.overall_score || "-"}</div>
    <div style="color:#6b7280;font-size:13px;">综合评分</div>
  </div>
  <div class="grade" style="background:#6366f120;color:#818cf8;">${report?.grade || "-"}</div>
  <div>
    <div style="font-size:20px;font-weight:600;">${report?.pass_probability || 0}%</div>
    <div style="color:#6b7280;font-size:13px;">通过概率</div>
  </div>
</div>

<div class="summary">${report?.summary || ""}</div>

<h2>多维度评估</h2>
${dimsHTML}

<h2>表现亮点</h2>
<ul>${(report?.strengths || []).map((s: string) => `<li style="color:#22c55e;margin-bottom:4px;">+ ${s}</li>`).join("")}</ul>

<h2>需要改进</h2>
<ul>${(report?.weaknesses || []).map((w: string) => `<li style="color:#eab308;margin-bottom:4px;">- ${w}</li>`).join("")}</ul>

<h2>改进建议</h2>
<ul>${(report?.recommendations || []).map((r: string) => `<li style="color:#60a5fa;margin-bottom:4px;">* ${r}</li>`).join("")}</ul>

<h2>面试对话记录</h2>
<div style="background:#111827;border-radius:8px;padding:16px;font-size:13px;">${conversationHTML}</div>

<div style="text-align:center;color:#4b5563;font-size:11px;margin-top:40px;">Generated by AI 求职陪练官</div>
</body>
</html>`;
}
