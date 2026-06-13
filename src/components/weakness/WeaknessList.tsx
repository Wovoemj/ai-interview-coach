"use client";

import { AlertTriangle } from "lucide-react";
import type { WeaknessItem } from "@/types";

const severityLabels: Record<number, { label: string; color: string }> = {
  5: { label: "严重", color: "bg-red-500/20 text-red-400" },
  4: { label: "较重", color: "bg-orange-500/20 text-orange-400" },
  3: { label: "中等", color: "bg-yellow-500/20 text-yellow-400" },
  2: { label: "轻微", color: "bg-blue-500/20 text-blue-400" },
  1: { label: "一般", color: "bg-gray-500/20 text-gray-400" },
};

export function WeaknessList({ weaknesses }: { weaknesses: WeaknessItem[] }) {
  if (!weaknesses?.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <AlertTriangle className="w-4.5 h-4.5 text-yellow-400" />
        <h3 className="text-sm font-medium text-white">知识薄弱点</h3>
      </div>
      {weaknesses.map((w, i) => {
        const sev = severityLabels[w.severity] || severityLabels[3];
        return (
          <div key={i} className="bg-[#0d1117] rounded-xl p-4 border border-[#1e293b]">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${sev.color}`}>
                {sev.label}
              </span>
              <span className="text-xs text-gray-500">{w.category}</span>
            </div>
            <p className="text-sm text-gray-200 mb-1">{w.description}</p>
            <p className="text-xs text-gray-500">面试表现: {w.evidence}</p>
            <p className="text-xs text-gray-500 mt-0.5">影响: {w.impact}</p>
          </div>
        );
      })}
    </div>
  );
}
