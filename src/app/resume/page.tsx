"use client";

import { useState, useEffect, useRef } from "react";
import { FileText, Sparkles, ArrowLeft, Trash2, Wand2, Plus, FileSearch } from "lucide-react";
import { FileUploadZone } from "@/components/resume/FileUploadZone";
import { ResumePreview } from "@/components/resume/ResumePreview";
import { AnalysisResult } from "@/components/resume/AnalysisResult";
import { ATSScore } from "@/components/resume/ATSScore";
import { DeepATSScore } from "@/components/resume/DeepATSScore";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { formatDate, processSSEStream, parseSSEJsonResult } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Resume, ResumeAnalysis, ResumeOptimization } from "@/types";

export default function ResumePage() {
  const [list, setList] = useState<Resume[]>([]);
  const [selected, setSelected] = useState<Resume | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [optimization, setOptimization] = useState<ResumeOptimization | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [atsResult, setAtsResult] = useState<any>(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const [deepAtsResult, setDeepAtsResult] = useState<any>(null);
  const [deepAtsLoading, setDeepAtsLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [streamingText, setStreamingText] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchList = () => {
    fetch("/api/resume/list")
      .then((r) => r.json())
      .then((d) => setList(Array.isArray(d) ? d : []));
  };

  useEffect(() => { fetchList(); }, []);
  
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const selectResume = (r: Resume) => {
    setSelected(r);
    setAnalysis(r.ai_analysis ? JSON.parse(r.ai_analysis) : null);
    setOptimization(r.ai_optimized ? JSON.parse(r.ai_optimized) : null);
    setShowUpload(false);
    setAtsResult(null);
    setDeepAtsResult(null);
  };

  const handleAnalyze = async () => {
    if (!selected) return;
    setAnalyzing(true);
    setElapsed(0);
    setStreamingText("");
    const startTime = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    
    try {
      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selected.id }),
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
      
      setAnalysis(analysisResult);
      
      // 保存到数据库
      await fetch("/api/resume/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selected.id, save: true, analysis: analysisResult }),
      });
      
      toast.success("分析完成");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "分析失败");
    } finally {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setAnalyzing(false);
      setStreamingText("");
    }
  };

  const handleOptimize = async () => {
    if (!selected) return;
    setOptimizing(true);
    try {
      const res = await fetch("/api/resume/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selected.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOptimization(data);
      toast.success("简历优化完成");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "优化失败");
    } finally {
      setOptimizing(false);
    }
  };

  const handleATS = async () => {
    if (!selected) return;
    setAtsLoading(true);
    setAtsResult(null);
    try {
      const res = await fetch("/api/resume/ats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selected.id }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "ATS 分析失败");
      }
      setAtsResult(await res.json());
      toast.success("ATS 扫描完成");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ATS 分析失败");
    } finally {
      setAtsLoading(false);
    }
  };

  const handleDeepATS = async () => {
    if (!selected) return;
    setDeepAtsLoading(true);
    setDeepAtsResult(null);
    try {
      const res = await fetch("/api/resume/deep-ats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selected.id }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "深度分析失败");
      }
      setDeepAtsResult(await res.json());
      toast.success("深度 ATS 分析完成");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "深度分析失败");
    } finally {
      setDeepAtsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/resume/${selected.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("删除失败");
      toast.success("已删除");
      setList((prev) => prev.filter((r) => r.id !== selected.id));
      setSelected(null);
      setAnalysis(null);
      setOptimization(null);
    } catch {
      toast.error("删除失败");
    } finally {
      setDeleting(false);
      setShowDelete(false);
    }
  };

  // List view
  if (!selected && !showUpload) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto animate-page-enter relative">
        {/* 背景装饰 */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-blue-500/8 to-cyan-500/8 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">简历体检</h1>
            <p className="text-sm text-gray-400 mt-1">上传简历，AI帮你找问题并给出优化建议</p>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-200 hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            上传新简历
          </button>
        </div>

        {list.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-full h-full" />}
            title="暂无简历"
            description="上传你的第一份简历，开始AI分析"
            action={{
              label: "上传简历",
              onClick: () => setShowUpload(true),
            }}
          />
        ) : (
          <div className="space-y-3">
            {list.map((r) => (
              <button
                key={r.id}
                onClick={() => selectResume(r)}
                className="w-full text-left glass-card rounded-xl p-4 hover:border-blue-500/20 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{r.filename}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{formatDate(r.created_at)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.ai_analysis && (
                      <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">已分析</span>
                    )}
                    {r.ai_optimized && (
                      <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">已优化</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Upload view
  if (showUpload && !selected) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto animate-page-enter">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setShowUpload(false)} className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-white">上传简历</h1>
        </div>
        <FileUploadZone
          onUploadComplete={(data) => {
            fetchList();
            setShowUpload(false);
            // Auto-select the new resume
            fetch("/api/resume/list")
              .then((r) => r.json())
              .then((d) => {
                const resumes = Array.isArray(d) ? d : [];
                const newest = resumes.find((r: Resume) => r.id === data.id);
                if (newest) selectResume(newest);
              });
          }}
        />
      </div>
    );
  }

  // Detail view
  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto animate-page-enter w-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setSelected(null); setAnalysis(null); setOptimization(null); setShowUpload(false); }}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">简历体检</h1>
            <p className="text-sm text-gray-400">{selected!.filename}</p>
          </div>
        </div>
        <button onClick={() => setShowDelete(true)} className="p-2 text-gray-500 hover:text-red-400 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="space-y-4 lg:col-span-2">
          {/* 简历元数据 */}
          <div className="bg-[#0d1117] border border-[#1e293b] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-400">简历信息</h3>
              <span className="text-xs px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-full">
                {selected!.file_type?.toUpperCase() || 'PDF'}
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-gray-500">文件名</span>
                <span className="text-xs text-gray-300 truncate max-w-[150px]">{selected!.filename}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-gray-500">上传时间</span>
                <span className="text-xs text-gray-300">{new Date(selected!.created_at).toLocaleDateString('zh-CN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-gray-500">最后更新</span>
                <span className="text-xs text-gray-300">{new Date(selected!.updated_at).toLocaleDateString('zh-CN')}</span>
              </div>
              {selected!.raw_text && (
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">文本长度</span>
                  <span className="text-xs text-gray-300">{selected!.raw_text.length} 字符</span>
                </div>
              )}
            </div>
          </div>
          
          <ResumePreview text={selected!.raw_text || ""} optimizedText={optimization?.optimized_text} />
          <div className="flex gap-2">
            {!analysis && (
              <button onClick={handleAnalyze} disabled={analyzing}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50">
                <Sparkles className="w-3.5 h-3.5" />
                {analyzing ? "分析中..." : "AI分析"}
              </button>
            )}
            {analysis && !optimization && (
              <button onClick={handleOptimize} disabled={optimizing}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50">
                <Wand2 className="w-3.5 h-3.5" />
                {optimizing ? "优化中..." : "优化简历"}
              </button>
            )}
            <button onClick={handleATS} disabled={atsLoading}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-colors disabled:opacity-50 ${
                atsResult ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50" : "bg-[#1e293b] text-gray-300 hover:bg-[#334155] border border-[#1e293b]"
              }`}>
              <FileSearch className="w-3.5 h-3.5" />
              {atsLoading ? "扫描中..." : "ATS"}
            </button>
            <button onClick={handleDeepATS} disabled={deepAtsLoading}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-colors disabled:opacity-50 ${
                deepAtsResult ? "bg-purple-500/20 text-purple-400 border border-purple-500/50" : "bg-[#1e293b] text-gray-300 hover:bg-[#334155] border border-[#1e293b]"
              }`}>
              <Sparkles className="w-3.5 h-3.5" />
              {deepAtsLoading ? "分析中..." : "深度分析"}
            </button>
          </div>
        </div>

        <div className="lg:col-span-3 w-full">
          {analyzing && (
            <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                <span className="text-sm text-white">AI 正在分析简历... {elapsed > 0 ? `(${elapsed}秒)` : ''}</span>
              </div>
              {streamingText && (
                <div className="bg-[#0d1117] rounded-lg p-3 max-h-60 overflow-y-auto">
                  <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans">{streamingText}</pre>
                </div>
              )}
              {!streamingText && (
                <div className="text-xs text-gray-500">正在生成分析结果...</div>
              )}
            </div>
          )}
          {optimizing && <LoadingSpinner text="AI 正在优化简历..." />}
          {atsLoading && <LoadingSpinner text="ATS 系统扫描中..." />}
          {deepAtsLoading && <LoadingSpinner text="深度 ATS 分析中..." />}
          {deepAtsResult && <DeepATSScore result={deepAtsResult} />}
          {atsResult && !deepAtsResult && <ATSScore result={atsResult} />}
          {analysis && !optimizing && !atsResult && !deepAtsResult && <AnalysisResult analysis={analysis} />}
          {optimization && (
            <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
              <h3 className="text-sm font-medium text-white mb-3">优化改动 ({optimization.changes_made.length}处)</h3>
              <div className="space-y-3">
                {optimization.changes_made.map((c, i) => (
                  <div key={i} className="bg-[#0d1117] rounded-lg p-3">
                    <span className="text-xs text-indigo-400">{c.section}</span>
                    <div className="mt-1.5 text-xs space-y-1">
                      <div className="text-red-400/70 line-through">{c.original}</div>
                      <div className="text-green-400">{c.improved}</div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{c.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {!analysis && !analyzing && !optimizing && (
            <EmptyState icon={<FileText className="w-full h-full" />} title="等待分析" description="点击左侧按钮，AI将对你的简历进行深度分析" />
          )}
        </div>
      </div>

      {showDelete && (
        <ConfirmDialog
          title="删除简历"
          message={`确认删除简历「${selected!.filename}」？此操作不可撤销。`}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
          loading={deleting}
        />
      )}
    </div>
  );
}
