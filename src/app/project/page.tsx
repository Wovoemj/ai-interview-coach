"use client";

import { useState, useEffect, useRef } from "react";
import { Code2, Sparkles, ArrowLeft, Trash2, Plus } from "lucide-react";
import { GitHubImport } from "@/components/project/GitHubImport";
import { FileTree } from "@/components/project/FileTree";
import { AnalysisResult } from "@/components/project/AnalysisResult";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { formatDate, processSSEStream, parseSSEJsonResult } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Project, ProjectAnalysis } from "@/types";

export default function ProjectPage() {
  const [list, setList] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  const [analysis, setAnalysis] = useState<ProjectAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchList = () => {
    fetch("/api/project/list")
      .then((r) => r.json())
      .then((d) => setList(Array.isArray(d) ? d : []));
  };

  useEffect(() => { fetchList(); }, []);
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const selectProject = (p: Project) => {
    setSelected(p);
    setAnalysis(p.ai_analysis ? JSON.parse(p.ai_analysis) : null);
    setShowImport(false);
  };

  const handleAnalyze = async () => {
    if (!selected) return;
    setAnalyzing(true);
    setStreamingText("");
    setElapsed(0);
    const startTime = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    
    try {
      const res = await fetch("/api/project/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: selected.id }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "分析失败");
      }
      
      let fullText = "";
      for await (const text of processSSEStream(res)) {
        fullText = text;
        setStreamingText(fullText);
      }
      
      const data = parseSSEJsonResult(fullText);
      setAnalysis(data);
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

  const handleDelete = async () => {
    if (!selected) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/project/${selected.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("删除失败");
      toast.success("已删除");
      setList((prev) => prev.filter((p) => p.id !== selected.id));
      setSelected(null);
      setAnalysis(null);
    } catch {
      toast.error("删除失败");
    } finally {
      setDeleting(false);
      setShowDelete(false);
    }
  };

  // List view
  if (!selected && !showImport) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto animate-page-enter relative">
        {/* 背景装饰 */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-emerald-500/8 to-teal-500/8 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">项目深挖</h1>
            <p className="text-sm text-gray-400 mt-1">导入项目代码，AI帮你梳理架构、提炼面试亮点</p>
          </div>
          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-200 hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            导入项目
          </button>
        </div>

        {list.length === 0 ? (
          <EmptyState
            icon={<Code2 className="w-full h-full" />}
            title="暂无项目"
            description="导入你的第一个项目，开始AI分析"
            action={{
              label: "导入项目",
              onClick: () => setShowImport(true),
            }}
          />
        ) : (
          <div className="space-y-3">
            {list.map((p) => (
              <button
                key={p.id}
                onClick={() => selectProject(p)}
                className="w-full text-left glass-card rounded-xl p-4 hover:border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <Code2 className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{p.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {p.source_type === "github" ? "GitHub" : "上传"} · {formatDate(p.created_at)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.ai_analysis && (
                      <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">已分析</span>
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

  // Import view
  if (showImport && !selected) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto animate-page-enter">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setShowImport(false)} className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-white">导入项目</h1>
        </div>
        <GitHubImport
          onImportComplete={(data) => {
            fetchList();
            setShowImport(false);
            fetch("/api/project/list")
              .then((r) => r.json())
              .then((d) => {
                const projects = Array.isArray(d) ? d : [];
                const newest = projects.find((p: Project) => p.id === data.id);
                if (newest) selectProject(newest);
              });
          }}
        />
      </div>
    );
  }

  // Detail view
  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto animate-page-enter w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setSelected(null); setAnalysis(null); setShowImport(false); }}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white">{selected!.name}</h1>
            <p className="text-xs text-gray-400">项目深度分析</p>
          </div>
        </div>
        <button onClick={() => setShowDelete(true)} className="p-2 text-gray-500 hover:text-red-400 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="space-y-4 lg:col-span-2">
          <FileTree tree={selected!.file_tree || ""} />
          {selected!.readme_content && (
            <div className="bg-[#0d1117] border border-[#1e293b] rounded-xl p-4 max-h-60 overflow-auto">
              <h3 className="text-sm font-medium text-gray-400 mb-2">README</h3>
              <p className="text-xs text-gray-400 whitespace-pre-wrap">{selected!.readme_content}</p>
            </div>
          )}
          {!analysis && (
            <button onClick={handleAnalyze} disabled={analyzing}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50">
              <Sparkles className="w-3.5 h-3.5" />
              {analyzing ? "分析中..." : "AI分析"}
            </button>
          )}
        </div>

        <div className="lg:col-span-3 w-full">
          {analyzing && (
            <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                <span className="text-sm text-white">AI 正在分析项目... {elapsed > 0 ? `(${elapsed}秒)` : ''}</span>
              </div>
              {streamingText ? (
                <div className="bg-[#0d1117] rounded-lg p-3 max-h-60 overflow-y-auto">
                  <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans">{streamingText}</pre>
                </div>
              ) : (
                <div className="text-xs text-gray-500">正在生成分析结果...</div>
              )}
            </div>
          )}
          {analysis && <AnalysisResult analysis={analysis} />}
          {!analysis && !analyzing && (
            <EmptyState icon={<Code2 className="w-full h-full" />} title="等待分析" description="点击左侧按钮，AI将对项目进行深度分析" />
          )}
        </div>
      </div>

      {showDelete && (
        <ConfirmDialog
          title="删除项目"
          message={`确认删除项目「${selected!.name}」？此操作不可撤销。`}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
          loading={deleting}
        />
      )}
    </div>
  );
}
