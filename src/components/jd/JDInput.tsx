"use client";

import { useState } from "react";
import { FileText, Link, Clipboard, Loader2 } from "lucide-react";

interface JDInputProps {
  onAnalyze: (jdText: string, jdUrl?: string) => void;
  loading: boolean;
  elapsed?: number;
  streamingText?: string;
}

export function JDInput({ onAnalyze, loading, elapsed = 0, streamingText = "" }: JDInputProps) {
  const [jdText, setJdText] = useState("");
  const [jdUrl, setJdUrl] = useState("");
  const [mode, setMode] = useState<"paste" | "url">("paste");

  const handleSubmit = () => {
    if (mode === "paste" && jdText.trim()) {
      onAnalyze(jdText.trim());
    } else if (mode === "url" && jdUrl.trim()) {
      onAnalyze(`[URL: ${jdUrl}]`, jdUrl.trim());
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setJdText(text);
    } catch {
      // Clipboard API may fail
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex gap-2">
        <button
          onClick={() => setMode("paste")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
            mode === "paste"
              ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/50"
              : "bg-[#1e293b] text-gray-400 border border-[#1e293b] hover:border-[#334155]"
          }`}
        >
          <Clipboard className="w-4 h-4" />
          粘贴 JD
        </button>
        <button
          onClick={() => setMode("url")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
            mode === "url"
              ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/50"
              : "bg-[#1e293b] text-gray-400 border border-[#1e293b] hover:border-[#334155]"
          }`}
        >
          <Link className="w-4 h-4" />
          输入 URL
        </button>
      </div>

      {mode === "paste" ? (
        <div className="relative">
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder={"粘贴职位描述 (JD)...\n\n例如：\n岗位：高级前端工程师\n要求：\n1. 3年以上 React/Vue 开发经验\n2. 熟悉 TypeScript\n3. 有大型项目架构经验..."}
            className="w-full h-48 bg-[#0d1117] border border-[#1e293b] rounded-lg p-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none"
          />
          <button
            onClick={handlePaste}
            className="absolute top-3 right-3 p-1.5 rounded-md bg-[#1e293b] text-gray-400 hover:text-white hover:bg-[#334155] transition-colors"
            title="从剪贴板粘贴"
          >
            <Clipboard className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <input
          type="url"
          value={jdUrl}
          onChange={(e) => setJdUrl(e.target.value)}
          placeholder="输入招聘链接 URL（如 Boss直聘、拉勾等）"
          className="w-full bg-[#0d1117] border border-[#1e293b] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
      )}

      {loading && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-sm text-white">AI 正在分析匹配度... {elapsed > 0 ? `(${elapsed}秒)` : ''}</span>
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
      
      <button
        onClick={handleSubmit}
        disabled={loading || (mode === "paste" ? !jdText.trim() : !jdUrl.trim())}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg px-4 py-3 text-sm font-medium transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            AI 分析中... {elapsed > 0 ? `(${elapsed}秒)` : ''}
          </>
        ) : (
          <>
            <FileText className="w-4 h-4" />
            开始匹配分析
          </>
        )}
      </button>
    </div>
  );
}
