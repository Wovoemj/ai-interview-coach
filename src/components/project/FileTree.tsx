"use client";

import { Folder, File } from "lucide-react";

export function FileTree({ tree }: { tree: string }) {
  if (!tree) return null;

  const lines = tree.split("\n").filter(Boolean);

  return (
    <div className="bg-[#0d1117] border border-[#1e293b] rounded-xl p-4 max-h-80 overflow-auto">
      <h3 className="text-sm font-medium text-gray-400 mb-2">项目结构</h3>
      <div className="font-mono text-xs space-y-0.5">
        {lines.map((line, i) => {
          const isDir = line.trimEnd().endsWith("/");
          const trimmed = line.trim();
          return (
            <div key={i} className="flex items-center gap-1.5 text-gray-400">
              {isDir ? (
                <Folder className="w-3.5 h-3.5 text-yellow-500/70 shrink-0" />
              ) : (
                <File className="w-3.5 h-3.5 text-gray-600 shrink-0" />
              )}
              <span className={isDir ? "text-gray-300" : ""}>{trimmed}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
