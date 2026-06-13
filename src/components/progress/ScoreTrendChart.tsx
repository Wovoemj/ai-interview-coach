"use client";

import { scoreColor } from "@/lib/utils";

interface ScoreTrendChartProps {
  data: { date: string; score: number }[];
}

export function ScoreTrendChart({ data }: ScoreTrendChartProps) {
  if (!data.length) return null;
  const maxScore = Math.max(...data.map((d) => d.score), 100);

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
      <h3 className="text-sm font-medium text-white mb-4">分数趋势</h3>
      <div className="flex items-end gap-2 h-40">
        {data.map((d, i) => {
          const height = (d.score / maxScore) * 100;
          const date = new Date(d.date);
          const label = `${date.getMonth() + 1}/${date.getDate()}`;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className={`text-xs font-medium ${scoreColor(d.score)}`}>{d.score}</span>
              <div
                className={`w-full rounded-t transition-all ${
                  d.score >= 80 ? "bg-green-500" : d.score >= 60 ? "bg-yellow-500" : "bg-red-500"
                }`}
                style={{ height: `${height}%`, minHeight: "4px" }}
              />
              <span className="text-[10px] text-gray-500">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
