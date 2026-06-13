"use client";

import { DIMENSION_LABELS } from "@/lib/constants";

interface RadarChartProps {
  data: Record<string, number>;
  size?: number;
}

export function RadarChart({ data, size = 240 }: RadarChartProps) {
  const entries = Object.entries(data);
  if (entries.length === 0) return null;

  const center = size / 2;
  const maxRadius = size / 2 - 30;
  const levels = 5;
  const angleStep = (2 * Math.PI) / entries.length;

  const getPoint = (index: number, value: number) => {
    const angle = angleStep * index - Math.PI / 2;
    const r = (value / 100) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  // Generate polygon points for data
  const dataPoints = entries.map(([_, val], i) => getPoint(i, val));
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  // Generate grid polygons
  const gridPolygons = Array.from({ length: levels }, (_, level) => {
    const r = ((level + 1) / levels) * maxRadius;
    return entries.map((_, i) => {
      const angle = angleStep * i - Math.PI / 2;
      return `${i === 0 ? "M" : "L"} ${center + r * Math.cos(angle)} ${center + r * Math.sin(angle)}`;
    }).join(" ") + " Z";
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Grid */}
      {gridPolygons.map((path, i) => (
        <path
          key={i}
          d={path}
          fill="none"
          stroke="#1e293b"
          strokeWidth="1"
        />
      ))}

      {/* Axes */}
      {entries.map((_, i) => {
        const angle = angleStep * i - Math.PI / 2;
        return (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={center + maxRadius * Math.cos(angle)}
            y2={center + maxRadius * Math.sin(angle)}
            stroke="#1e293b"
            strokeWidth="1"
          />
        );
      })}

      {/* Data polygon */}
      <path
        d={dataPath}
        fill="rgba(99, 102, 241, 0.2)"
        stroke="#6366f1"
        strokeWidth="2"
      />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="4"
          fill="#6366f1"
          stroke="#0d1117"
          strokeWidth="2"
        />
      ))}

      {/* Labels */}
      {entries.map(([key, val], i) => {
        const angle = angleStep * i - Math.PI / 2;
        const labelR = maxRadius + 20;
        const x = center + labelR * Math.cos(angle);
        const y = center + labelR * Math.sin(angle);
        const label = DIMENSION_LABELS[key] || key;
        return (
          <g key={i}>
            <text
              x={x}
              y={y - 6}
              textAnchor="middle"
              className="fill-gray-400"
              fontSize="11"
            >
              {label}
            </text>
            <text
              x={x}
              y={y + 8}
              textAnchor="middle"
              className="fill-white"
              fontSize="13"
              fontWeight="bold"
            >
              {val}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
