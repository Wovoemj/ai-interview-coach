"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeft, FileText, Sparkles, Trash2, Briefcase, Search, Layers } from "lucide-react";
import { toast } from "react-hot-toast";
import { JDInput } from "@/components/jd/JDInput";
import { MatchResult } from "@/components/jd/MatchResult";
import { JDRecommendResult } from "@/components/jd/JDRecommendResult";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";
import { processSSEStream, parseSSEJsonResult } from "@/lib/utils";
import type { Resume, JDAnalysis, JDAnalysisRecord, JDRecommendResult as JDRecommendResultType } from "@/types";

export default function JDPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null);
  const [history, setHistory] = useState<JDAnalysisRecord[]>([]);
  const [result, setResult] = useState<JDAnalysis | null>(null);
  const [recommendResult, setRecommendResult] = useState<JDRecommendResultType | null>(null);
  const [mode, setMode] = useState<"match" | "recommend">("match");
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedText, setOptimizedText] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [streamingText, setStreamingText] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchResumes();
    fetchHistory();
  }, []);
  
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await fetch("/api/resume/list");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setResumes(data);
      }
    } catch { /* ignore */ }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/jd/history");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setHistory(data);
      }
    } catch { /* ignore */ }
  };

  const handleAnalyze = async (text: string, url?: string) => {
    if (!selectedResumeId) {
      toast.error("请先选择一份简历");
      return;
    }
    setLoading(true);
    setResult(null);
    setRecommendResult(null);
    setOptimizedText(null);
    setJdText(text);
    setElapsed(0);
    setStreamingText("");
    const startTime = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    
    try {
      const res = await fetch("/api/jd/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selectedResumeId, jdText: text, jdUrl: url }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "分析失败");
      }
      
      // 处理流式响应
      let fullText = "";
      for await (const text of processSSEStream(res)) {
        fullText = text;
        setStreamingText(fullText);
      }
      
      // 解析完整的JSON结果
      const analysisResult = parseSSEJsonResult(fullText);
      
      setResult(analysisResult);
      
      // 保存到数据库
      await fetch("/api/jd/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          resumeId: selectedResumeId, 
          jdText: text, 
          jdUrl: url || null,
          matchScore: analysisResult.match_score,
          matchResultJson: JSON.stringify(analysisResult)
        }),
      });
      
      toast.success("匹配分析完成！");
      fetchHistory();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "分析失败");
    } finally {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setLoading(false);
      setStreamingText("");
    }
  };

  const handleRecommend = async () => {
    if (!selectedResumeId) {
      toast.error("请先选择一份简历");
      return;
    }
    setLoading(true);
    setResult(null);
    setRecommendResult(null);
    setElapsed(0);
    setStreamingText("");
    const startTime = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    try {
      const res = await fetch("/api/jd/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selectedResumeId }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "推荐失败");
      }

      let fullText = "";
      for await (const text of processSSEStream(res)) {
        fullText = text;
        setStreamingText(fullText);
      }

      const resultData = parseSSEJsonResult(fullText);
      setRecommendResult(resultData);
      toast.success("职位推荐完成！");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "推荐失败");
    } finally {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setLoading(false);
      setStreamingText("");
    }
  };

  const handleOptimize = async () => {
    if (!selectedResumeId || !jdText) return;
    setOptimizing(true);
    try {
      const res = await fetch("/api/jd/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: selectedResumeId,
          jdText,
          matchAnalysis: result ? JSON.stringify(result) : "",
        }),
      });
      if (!res.ok) throw new Error("优化失败");
      const data = await res.json();
      setOptimizedText(data.optimized_text);
      toast.success("简历优化完成！");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "优化失败");
    } finally {
      setOptimizing(false);
    }
  };

  const loadFromHistory = (record: JDAnalysisRecord) => {
    if (record.match_result_json) {
      try {
        setResult(JSON.parse(record.match_result_json));
        setJdText(record.jd_text);
        setSelectedResumeId(record.resume_id);
        setShowHistory(false);
      } catch {
        toast.error("历史数据格式错误");
      }
    }
  };

  const deleteHistory = async (id: number) => {
    try {
      await fetch(`/api/jd/${id}`, { method: "DELETE" });
      setHistory((prev) => prev.filter((h) => h.id !== id));
      toast.success("已删除");
    } catch {}
  };

  // Detail view
  if (result) {
    return (
      <div className="p-4 md:p-8 max-w-5xl mx-auto animate-page-enter">
        <button
          onClick={() => { setResult(null); setOptimizedText(null); }}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: JD + Resume Preview */}
          <div className="space-y-4">
            <div className="bg-[#111827] rounded-xl p-5 border border-[#1e293b]">
              <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                目标职位描述
              </h3>
              <div className="text-sm text-gray-300 whitespace-pre-wrap max-h-60 overflow-y-auto">{jdText}</div>
            </div>

            {optimizedText && (
              <div className="bg-[#111827] rounded-xl p-5 border border-indigo-500/30">
                <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  AI 定制优化后的简历
                </h3>
                <div className="text-sm text-gray-300 max-h-96 overflow-y-auto">
                  <MarkdownRenderer content={optimizedText} />
                </div>
              </div>
            )}
          </div>

          {/* Right: Match Result */}
          <div>
            <MatchResult
              result={result}
              onOptimize={handleOptimize}
              optimizing={optimizing}
            />
          </div>
        </div>
      </div>
    );
  }

  if (recommendResult) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto animate-page-enter">
        <button
          onClick={() => setRecommendResult(null)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>
        <JDRecommendResult result={recommendResult} />
      </div>
    );
  }

  // List / Input view
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-page-enter relative">
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-purple-500/8 to-pink-500/8 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">JD 智能匹配</h1>
          <p className="text-sm text-gray-400 mt-1">
            {mode === "match" ? "粘贴职位描述，AI 深度匹配你的简历" : "AI 根据你的简历推荐最适合的岗位方向"}
          </p>
        </div>
        {mode === "match" && history.length > 0 && (
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            历史记录 ({history.length})
          </button>
        )}
      </div>

      <div className="flex gap-1 mb-6 bg-[#0d1117] p-1 rounded-xl border border-[#1e293b]">
        <button
          onClick={() => { setMode("match"); setRecommendResult(null); }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            mode === "match"
              ? "bg-indigo-500/20 text-indigo-400 shadow-sm"
              : "text-gray-400 hover:text-gray-300"
          }`}
        >
          <Search className="w-4 h-4" />
          输入 JD 匹配分析
        </button>
        <button
          onClick={() => { setMode("recommend"); setResult(null); }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            mode === "recommend"
              ? "bg-indigo-500/20 text-indigo-400 shadow-sm"
              : "text-gray-400 hover:text-gray-300"
          }`}
        >
          <Layers className="w-4 h-4" />
          根据简历推荐职位
        </button>
      </div>

      {/* History */}
      {showHistory && (
        <div className="bg-[#111827] rounded-xl p-4 border border-[#1e293b] mb-6">
          <h3 className="text-sm font-medium text-white mb-3">分析历史</h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {history.map((h) => (
              <div key={h.id} className="flex items-center gap-3 p-3 bg-[#0d1117] rounded-lg group">
                <button
                  onClick={() => loadFromHistory(h)}
                  className="flex-1 text-left"
                >
                  <div className="text-sm text-gray-300 line-clamp-1">{h.jd_text.slice(0, 80)}...</div>
                  <div className="text-xs text-gray-500 mt-1">
                    匹配度: {h.match_score ?? "-"}% · {new Date(h.created_at).toLocaleDateString("zh-CN")}
                  </div>
                </button>
                <button
                  onClick={() => deleteHistory(h.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resume Selection */}
      <div className="glass-card rounded-xl p-5 mb-6">
        <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/15">
            <FileText className="w-4 h-4 text-purple-400" />
          </div>
          选择匹配简历
        </h3>
        {resumes.length === 0 ? (
          <p className="text-sm text-gray-500">暂无简历，请先上传一份简历</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {resumes.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedResumeId(r.id)}
                className={`text-left p-3 rounded-lg border text-sm transition-colors ${
                  selectedResumeId === r.id
                    ? "border-indigo-500 bg-indigo-500/10 text-white"
                    : "border-[#1e293b] bg-[#0d1117] text-gray-400 hover:border-[#334155]"
                }`}
              >
                <div className="font-medium truncate">{r.filename}</div>
                <div className="text-xs text-gray-500 mt-1">{r.file_type.toUpperCase()}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "match" && (
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/15">
              <Briefcase className="w-4 h-4 text-indigo-400" />
            </div>
            输入职位描述
          </h3>
          <JDInput onAnalyze={handleAnalyze} loading={loading} elapsed={elapsed} streamingText={streamingText} />
        </div>
      )}

      {mode === "recommend" && (
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-500/15">
              <Sparkles className="w-4 h-4 text-purple-400" />
            </div>
            AI 职位推荐
          </h3>
          <p className="text-sm text-gray-400 mb-4">
            AI 将分析你的简历技能、项目经验和工作经历，推荐 3-5 个最适合你的技术岗位方向，并给出匹配度评分和提升建议。
          </p>

          {loading && streamingText ? (
            <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                <span className="text-sm text-white">AI 正在分析简历并推荐职位... {elapsed > 0 ? `(${elapsed}秒)` : ''}</span>
              </div>
              <div className="bg-[#0d1117] rounded-lg p-3 max-h-60 overflow-y-auto">
                <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans">{streamingText}</pre>
              </div>
            </div>
          ) : loading ? (
            <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                <span className="text-sm text-white">AI 正在分析简历并推荐职位... {elapsed > 0 ? `(${elapsed}秒)` : ''}</span>
              </div>
              <div className="text-xs text-gray-500">正在生成推荐结果...</div>
            </div>
          ) : null}

          <button
            onClick={handleRecommend}
            disabled={loading || !selectedResumeId}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 text-white rounded-lg px-4 py-3 text-sm font-medium transition-all shadow-lg shadow-purple-500/20"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? `AI 分析中... ${elapsed > 0 ? `(${elapsed}秒)` : ''}` : "开始智能推荐职位"}
          </button>
        </div>
      )}
    </div>
  );
}
