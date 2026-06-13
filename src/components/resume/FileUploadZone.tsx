"use client";

import { useCallback, useState, useRef } from "react";
import { Upload, FileText, X } from "lucide-react";
import toast from "react-hot-toast";

interface FileUploadZoneProps {
  onUploadComplete: (data: { id: number; filename: string; raw_text: string }) => void;
}

export function FileUploadZone({ onUploadComplete }: FileUploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mode, setMode] = useState<"file" | "text">("file");
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/resume/upload", { method: "POST", body: formData });
        const text = await res.text();
        if (!res.ok) {
          let errMsg = "上传失败";
          try { errMsg = JSON.parse(text).error || errMsg; } catch {}
          throw new Error(errMsg);
        }
        const data = JSON.parse(text);
        toast.success("简历上传成功");
        onUploadComplete(data);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "上传失败");
      } finally {
        setUploading(false);
      }
    },
    [onUploadComplete]
  );

  const handleText = useCallback(async () => {
    if (!text.trim()) return toast.error("请输入简历内容");
    setUploading(true);
    try {
      const res = await fetch("/api/resume/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const respText = await res.text();
      if (!res.ok) {
        let errMsg = "保存失败";
        try { errMsg = JSON.parse(respText).error || errMsg; } catch {}
        throw new Error(errMsg);
      }
      const data = JSON.parse(respText);
      toast.success("文本已保存");
      onUploadComplete(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败");
    } finally {
      setUploading(false);
    }
  }, [text, onUploadComplete]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(["file", "text"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              mode === m
                ? "bg-indigo-500/20 text-indigo-400"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            {m === "file" ? "上传文件" : "粘贴文本"}
          </button>
        ))}
      </div>

      {mode === "file" ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
          }}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            dragging
              ? "border-indigo-500 bg-indigo-500/10"
              : "border-[#1e293b] hover:border-[#334155]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.txt,.md,.jpg,.jpeg,.png"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <Upload className="w-8 h-8 text-gray-500 mx-auto mb-3" />
          <p className="text-sm text-gray-400">
            {uploading ? "上传中..." : "拖拽文件到此处，或点击上传"}
          </p>
          <p className="text-xs text-gray-600 mt-1">支持 PDF、TXT、MD、JPG、PNG</p>
        </div>
      ) : (
        <div className="space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此粘贴你的简历内容..."
            rows={10}
            className="w-full px-3 py-2 bg-[#0d1117] border border-[#1e293b] rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 resize-none"
          />
          <button
            onClick={handleText}
            disabled={uploading || !text.trim()}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
          >
            {uploading ? "保存中..." : "保存文本"}
          </button>
        </div>
      )}
    </div>
  );
}
