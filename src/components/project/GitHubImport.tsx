"use client";

import { useState, useRef } from "react";
import { GitBranch, Upload, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

interface GitHubImportProps {
  onImportComplete: (data: {
    id: number;
    name: string;
    file_tree: string;
    readme_content: string;
  }) => void;
}

export function GitHubImport({ onImportComplete }: GitHubImportProps) {
  const [url, setUrl] = useState("");
  const [importing, setImporting] = useState(false);
  const [mode, setMode] = useState<"github" | "file">("github");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleGithubImport = async () => {
    if (!url.trim()) return toast.error("请输入GitHub链接");
    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("github_url", url);
      const res = await fetch("/api/project/import", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("项目导入成功");
      onImportComplete(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "导入失败");
    } finally {
      setImporting(false);
    }
  };

  const handleFileImport = async (file: File) => {
    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/project/import", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("项目导入成功");
      onImportComplete(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "导入失败");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {([
          { key: "github" as const, label: "GitHub 链接", icon: GitBranch },
          { key: "file" as const, label: "上传文件", icon: Upload },
        ]).map((m) => (
          <button
            key={m.key}
            onClick={() => setMode(m.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${
              mode === m.key
                ? "bg-indigo-500/20 text-indigo-400"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <m.icon className="w-3.5 h-3.5" />
            {m.label}
          </button>
        ))}
      </div>

      {mode === "github" ? (
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/user/repo"
              className="w-full pl-9 pr-3 py-2 bg-[#0d1117] border border-[#1e293b] rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={handleGithubImport}
            disabled={importing}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 shrink-0"
          >
            {importing ? "导入中..." : "导入"}
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-[#1e293b] hover:border-[#334155] rounded-xl p-6 text-center cursor-pointer transition-colors"
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip,.tar,.gz"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileImport(file);
            }}
          />
          <Upload className="w-6 h-6 text-gray-500 mx-auto mb-2" />
          <p className="text-sm text-gray-400">
            {importing ? "导入中..." : "点击上传 ZIP 包"}
          </p>
        </div>
      )}
    </div>
  );
}
