"use client";

interface DimensionHeatmapProps {
  data: { session_id: number; date: string; scores: Record<string, number> }[];
}

const DIMENSION_LABELS: Record<string, string> = {
  technical_knowledge: "技术知识",
  problem_solving: "问题解决",
  communication: "沟通表达",
  project_depth: "项目理解",
  system_design: "系统设计",
};

function getHeatColor(score: number): string {
  if (score >= 80) return "bg-green-500/80";
  if (score >= 70) return "bg-green-500/50";
  if (score >= 60) return "bg-yellow-500/60";
  if (score >= 50) return "bg-orange-500/60";
  return "bg-red-500/60";
}

function getTextColor(score: number): string {
  if (score >= 60) return "text-white";
  return "text-gray-200";
}

export function DimensionHeatmap({ data }: DimensionHeatmapProps) {
  if (data.length === 0) return null;

  const dimensions = Object.keys(data[0].scores);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left text-xs text-gray-500 font-medium pb-2 pr-3">维度</th>
            {data.map((d, i) => (
              <th key={i} className="text-center text-xs text-gray-500 font-medium pb-2 px-1">
                #{i + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dimensions.map((dim) => (
            <tr key={dim}>
              <td className="text-xs text-gray-400 py-1.5 pr-3 whitespace-nowrap">
                {DIMENSION_LABELS[dim] || dim}
              </td>
              {data.map((d, i) => {
                const score = d.scores[dim] || 0;
                return (
                  <td key={i} className="py-1.5 px-1">
                    <div
                      className={`${getHeatColor(score)} ${getTextColor(score)} rounded text-center text-xs font-medium py-1.5 min-w-[36px]`}
                      title={`${DIMENSION_LABELS[dim]}: ${score}分 (${d.date})`}
                    >
                      {score}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
