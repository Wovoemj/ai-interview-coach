"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BarChart3, Download } from "lucide-react";
import { ChatArea } from "@/components/interview/ChatArea";
import { ScoreBoard } from "@/components/interview/ScoreBoard";
import { InterviewReport } from "@/components/interview/InterviewReport";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import toast from "react-hot-toast";
import type { InterviewSession, InterviewReport as ReportType } from "@/types";

export default function InterviewSessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = Number(params.sessionId);

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [report, setReport] = useState<ReportType | null>(null);
  const [messageCount, setMessageCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [scoring, setScoring] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [coachMode, setCoachMode] = useState(false);

  // Read voice/coach config from sessionStorage
  useEffect(() => {
    const configKey = `interview_config_${sessionId}`;
    const configStr = sessionStorage.getItem(configKey);
    if (configStr) {
      try {
        const config = JSON.parse(configStr);
        setVoiceMode(config.voiceMode || false);
        setCoachMode(config.coachMode || false);
      } catch {}
      sessionStorage.removeItem(configKey);
    }
  }, [sessionId]);

  useEffect(() => {
    fetch("/api/interview/history")
      .then((r) => r.json())
      .then((sessions: InterviewSession[]) => {
        const s = sessions.find((x) => x.id === sessionId);
        if (s) {
          setSession(s);
          if (s.report_json) {
            setReport(JSON.parse(s.report_json));
          }
        }
      });
  }, [sessionId]);

  useEffect(() => {
    if (session?.status === "completed") return;
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, [session?.status]);

  const handleEnd = useCallback(async () => {
    if (scoring) return;
    
    // Check if there are user responses
    const userMsgCount = messageCount > 0 ? Math.floor(messageCount / 2) : 0;
    if (userMsgCount === 0) {
      toast.error(session?.language === "en" ? "Please answer at least one question before ending" : "请先回答至少一个问题再结束面试");
      return;
    }
    
    setScoring(true);
    try {
      const res = await fetch("/api/interview/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.hasNoAnswers) {
          toast.error("请先回答至少一个问题再结束面试");
          return;
        }
        throw new Error(data.error);
      }
      setReport(data);
      setSession((s) => s ? { ...s, status: "completed", total_score: data.overall_score } : s);
      toast.success("面试评估完成");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "评分失败");
    } finally {
      setScoring(false);
    }
  }, [sessionId, scoring, messageCount, session?.language]);

  if (!session) {
    return <LoadingSpinner text="加载面试信息..." />;
  }

  if (report) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto animate-page-enter">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.push("/interview")}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">面试报告</h1>
            <p className="text-sm text-gray-400">{session.role} · 面试评估</p>
          </div>
          <button
            onClick={async () => {
              try {
                const res = await fetch("/api/export/report", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ sessionId }),
                });
                if (!res.ok) throw new Error("导出失败");
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `interview-report-${sessionId}.html`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success("报告已导出");
              } catch {
                toast.error("导出失败");
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#1e293b] text-gray-300 hover:text-white rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            导出报告
          </button>
        </div>
        <InterviewReport report={report} language={session.language || "zh"} />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-0px)] flex">
      <div className="w-72 border-r border-[#1e293b] p-4 flex flex-col bg-[#0a0f1a]">
        <button
          onClick={() => router.push("/interview")}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-5 transition-colors group"
        >
          <div className="w-8 h-8 bg-[#111827] border border-[#1e293b] rounded-lg flex items-center justify-center group-hover:bg-[#1e293b] group-hover:border-[#334155] transition-all duration-200">
            <ArrowLeft className="w-4 h-4" />
          </div>
          返回列表
        </button>
        
        <ScoreBoard
          messageCount={messageCount}
          elapsed={elapsed}
          language={session.language || "zh"}
        />
        
        <div className="mt-auto pt-4">
          <button
            onClick={handleEnd}
            disabled={scoring}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-500/20 to-red-600/20 hover:from-red-500/30 hover:to-red-600/30 text-red-400 text-sm font-medium rounded-xl border border-red-500/20 hover:border-red-500/30 transition-all duration-200 disabled:opacity-50 hover:shadow-lg hover:shadow-red-500/10"
          >
            <BarChart3 className="w-4 h-4" />
            {scoring ? (session.language === "en" ? "Scoring..." : "评估中...") : (session.language === "en" ? "End Interview" : "结束面试")}
          </button>
          <div className="mt-3 text-center text-xs text-gray-600">
            {session.language === "en" ? "AI will analyze your performance" : "AI将分析你的面试表现"}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-[#0d1117] min-w-0 overflow-hidden">
        <ChatArea
          sessionId={sessionId}
          onEnd={handleEnd}
          timePerQuestion={session.time_per_question}
          language={session.language || "zh"}
          onMessageCountChange={setMessageCount}
          voiceMode={voiceMode}
          coachMode={coachMode}
          role={session.role}
        />
      </div>
    </div>
  );
}
