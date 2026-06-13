"use client";

import { DIMENSION_LABELS, DIMENSION_COLORS } from "@/lib/constants";

interface SkillTimelineProps {
  data: { session_id: number; date: string; scores: Record<string, number> }[];
}

export function SkillTimeline({ data }: SkillTimelineProps) {
  if (data.length === 0) return null;

  const dimensions = Object.keys(data[0].scores);
  const width = 600;
  const height = 200;
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const xStep = data.length > 1 ? chartW / (data.length - 1) : chartW;

  const getX = (i: number) => padding.left + i * xStep;
  const getY = (val: number) => padding.top + chartH - (val / 100) * chartH;

  return (
    <div className="overflow-x-auto">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="min-w-[400px]">
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line
              x1={padding.left}
              y1={getY(v)}
              x2={width - padding.right}
              y2={getY(v)}
              stroke="#1e293b"
              strokeWidth="1"
              strokeDasharray={v === 0 ? "none" : "4 4"}
            />
            <text x={padding.left - 8} y={getY(v) + 4} textAnchor="end" className="fill-gray-600" fontSize="10">
              {v}
            </text>
          </g>
        ))}

        {/* Lines for each dimension */}
        {dimensions.map((dim) => {
          const points = data.map((d, i) => `${getX(i)},${getY(d.scores[dim] || 0)}`).join(" ");
          return (
            <g key={dim}>
              <polyline
                points={points}
                fill="none"
                stroke={DIMENSION_COLORS[dim] || "#6366f1"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {data.map((d, i) => (
                <circle
                  key={i}
                  cx={getX(i)}
                  cy={getY(d.scores[dim] || 0)}
                  r="3"
                  fill={DIMENSION_COLORS[dim] || "#6366f1"}
                  stroke="#0d1117"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          );
        })}

        {/* X axis labels */}
        {data.map((d, i) => (
          <text
            key={i}
            x={getX(i)}
            y={height - 8}
            textAnchor="middle"
            className="fill-gray-600"
            fontSize="9"
          >
            #{i + 1}
          </text>
        ))}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-3 mt-3">
        {dimensions.map((dim) => (
          <div key={dim} className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: DIMENSION_COLORS[dim] || "#6366f1" }}
            />
            {DIMENSION_LABELS[dim] || dim}
          </div>
        ))}
      </div>
    </div>
  );
}
