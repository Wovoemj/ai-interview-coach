"use client";

import { useState } from "react";
import { formatDate, scoreColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

const styleLabels: Record<string, string> = {
  gentle: "温柔型",
  pressure: "压力型",
  technical: "技术型",
  timed: "限时型",
};

interface SessionRow {
  id: number;
  role: string;
  style: string;
  total_score: number | null;
  started_at: string;
  message_count: number;
}

export function SessionComparison({ sessions }: { sessions: SessionRow[] }) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  if (!sessions.length) return null;

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === sessions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sessions.map((s) => s.id)));
    }
  };

  const selectedSessions = sessions.filter((s) => selectedIds.has(s.id));
  const showComparison = selectedIds.size >= 2;

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-white">面试记录对比</h3>
        {selectedIds.size > 0 && (
          <span className="text-xs text-gray-400">
            已选择 {selectedIds.size} 场面试
          </span>
        )}
      </div>

      {/* Comparison view */}
      {showComparison && (
        <div className="mb-4 p-3 bg-[#0d1117] rounded-lg border border-[#1e293b]">
          <h4 className="text-xs font-medium text-gray-400 mb-2">对比结果</h4>
          <div className="grid grid-cols-2 gap-4">
            {selectedSessions.slice(0, 2).map((s, i) => (
              <div key={s.id} className="text-center">
                <div className={cn("text-2xl font-bold", scoreColor(s.total_score ?? 0))}>
                  {s.total_score ?? "-"}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {s.role} · {formatDate(s.started_at)}
                </div>
              </div>
            ))}
          </div>
          {selectedSessions.length >= 2 && (
            <div className="mt-3 pt-3 border-t border-[#1e293b] text-center">
              <span className={cn(
                "text-sm font-medium",
                (selectedSessions[1].total_score ?? 0) > (selectedSessions[0].total_score ?? 0)
                  ? "text-green-400"
                  : (selectedSessions[1].total_score ?? 0) < (selectedSessions[0].total_score ?? 0)
                  ? "text-red-400"
                  : "text-gray-400"
              )}>
                {(selectedSessions[1].total_score ?? 0) > (selectedSessions[0].total_score ?? 0)
                  ? `进步 +${(selectedSessions[1].total_score ?? 0) - (selectedSessions[0].total_score ?? 0)}分`
                  : (selectedSessions[1].total_score ?? 0) < (selectedSessions[0].total_score ?? 0)
                  ? `下降 ${(selectedSessions[1].total_score ?? 0) - (selectedSessions[0].total_score ?? 0)}分`
                  : "分数持平"}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-500 border-b border-[#1e293b]">
              <th className="py-2 pr-2 w-8">
                <input
                  type="checkbox"
                  checked={selectedIds.size === sessions.length && sessions.length > 0}
                  onChange={selectAll}
                  className="w-3 h-3 rounded border-gray-600 bg-gray-700 text-indigo-500 focus:ring-indigo-500"
                />
              </th>
              <th className="text-left py-2 pr-4">岗位</th>
              <th className="text-left py-2 pr-4">风格</th>
              <th className="text-left py-2 pr-4">消息数</th>
              <th className="text-left py-2 pr-4">日期</th>
              <th className="text-right py-2">得分</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr
                key={s.id}
                className={cn(
                  "border-b border-[#1e293b] last:border-0 cursor-pointer transition-colors",
                  selectedIds.has(s.id) ? "bg-indigo-500/10" : "hover:bg-white/5"
                )}
                onClick={() => toggleSelect(s.id)}
              >
                <td className="py-2.5 pr-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(s.id)}
                    onChange={() => toggleSelect(s.id)}
                    className="w-3 h-3 rounded border-gray-600 bg-gray-700 text-indigo-500 focus:ring-indigo-500"
                  />
                </td>
                <td className="py-2.5 pr-4 text-white">{s.role}</td>
                <td className="py-2.5 pr-4 text-gray-400">{styleLabels[s.style] || s.style}</td>
                <td className="py-2.5 pr-4 text-gray-400">{s.message_count}</td>
                <td className="py-2.5 pr-4 text-gray-500 text-xs">{formatDate(s.started_at)}</td>
                <td className={`py-2.5 text-right font-bold ${s.total_score !== null ? scoreColor(s.total_score) : "text-gray-600"}`}>
                  {s.total_score !== null ? s.total_score : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
