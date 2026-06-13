"use client";

import { useState } from "react";

interface ResumePreviewProps {
  text: string;
  optimizedText?: string | null;
}

export function ResumePreview({ text, optimizedText }: ResumePreviewProps) {
  const [tab, setTab] = useState<"original" | "optimized">("original");

  if (!text) return null;

  const showToggle = optimizedText && tab === "original";

  return (
    <div className="bg-[#0d1117] border border-[#1e293b] rounded-xl overflow-hidden max-h-96">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1e293b]">
        <h3 className="text-sm font-medium text-gray-400">简历内容预览</h3>
        {optimizedText && (
          <div className="flex gap-1">
            <button
              onClick={() => setTab("original")}
              className={`text-xs px-2 py-1 rounded ${
                tab === "original" ? "bg-indigo-500/20 text-indigo-400" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              原始
            </button>
            <button
              onClick={() => setTab("optimized")}
              className={`text-xs px-2 py-1 rounded ${
                tab === "optimized" ? "bg-green-500/20 text-green-400" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              优化后
            </button>
          </div>
        )}
      </div>
      <div className="p-4 max-h-80 overflow-auto">
        <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
          {tab === "original" ? text : optimizedText}
        </pre>
      </div>
    </div>
  );
}
