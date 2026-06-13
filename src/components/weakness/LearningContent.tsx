"use client";

import { BookOpen, Clock } from "lucide-react";
import type { LearningPlanItem } from "@/types";

const priorityColors: Record<string, string> = {
  high: "bg-red-500/20 text-red-400",
  medium: "bg-yellow-500/20 text-yellow-400",
  low: "bg-green-500/20 text-green-400",
};

export function LearningContent({ plan }: { plan: LearningPlanItem[] }) {
  if (!plan?.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <BookOpen className="w-4.5 h-4.5 text-blue-400" />
        <h3 className="text-sm font-medium text-white">学习计划</h3>
      </div>
      {plan.map((item, i) => (
        <div key={i} className="bg-[#0d1117] rounded-xl p-4 border border-[#1e293b]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-white">{item.topic}</span>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[item.priority] || ""}`}>
                {item.priority}
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                ~{item.estimated_hours}h
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {item.key_concepts.map((c, j) => (
              <span key={j} className="text-xs px-2 py-0.5 bg-[#1e293b] text-gray-400 rounded-full">
                {c}
              </span>
            ))}
          </div>
          {item.resources?.length > 0 && (
            <div className="space-y-1">
              {item.resources.map((r, j) => (
                <div key={j} className="text-xs text-gray-500">
                  <span className="text-gray-400">[{r.type}]</span> {r.title}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
