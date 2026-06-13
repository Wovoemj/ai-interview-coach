"use client";

import { scoreColor } from "@/lib/utils";

interface PieChartProps {
  overallScore: number;
  atsScore: number;
  size?: number;
}

export function PieChart({ overallScore, atsScore, size = 160 }: PieChartProps) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const getOffset = (score: number) => {
    return circumference - (score / 100) * circumference;
  };

  return (
    <div className="flex items-center justify-center gap-6">
      {/* Overall Score Circle */}
      <div className="relative">
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={overallScore >= 80 ? "#22c55e" : overallScore >= 60 ? "#eab308" : "#ef4444"}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={getOffset(overallScore)}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${scoreColor(overallScore)}`}>{overallScore}</span>
          <span className="text-[10px] text-gray-500">综合评分</span>
        </div>
      </div>

      {/* ATS Score Circle */}
      <div className="relative">
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={atsScore >= 80 ? "#22c55e" : atsScore >= 60 ? "#eab308" : "#ef4444"}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={getOffset(atsScore)}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${scoreColor(atsScore)}`}>{atsScore}</span>
          <span className="text-[10px] text-gray-500">ATS友好度</span>
        </div>
      </div>
    </div>
  );
}