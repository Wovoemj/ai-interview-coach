"use client";

import type { ResumeAnalysis } from "@/types";

interface AnalysisPieChartProps {
  analysis: ResumeAnalysis;
}

export function AnalysisPieChart({ analysis }: AnalysisPieChartProps) {
  // 统计各个类别的数量
  const categories = [
    { name: "简历亮点", count: analysis.highlight_strengths?.length || 0, color: "#22c55e" },
    { name: "格式问题", count: analysis.formatting_issues?.length || 0, color: "#eab308" },
    { name: "内容缺失", count: analysis.content_gaps?.length || 0, color: "#f97316" },
    { name: "推荐关键词", count: analysis.keyword_suggestions?.length || 0, color: "#6366f1" },
    { name: "优化建议", count: analysis.improvement_suggestions?.length || 0, color: "#3b82f6" },
  ].filter(cat => cat.count > 0); // 只显示有数据的类别

  const total = categories.reduce((sum, cat) => sum + cat.count, 0);
  
  if (total === 0) return null;

  // 计算每个扇区的角度
  let currentAngle = 0;
  const segments = categories.map(cat => {
    const percentage = cat.count / total;
    const angle = percentage * 360;
    const segment = {
      ...cat,
      percentage,
      startAngle: currentAngle,
      endAngle: currentAngle + angle,
    };
    currentAngle += angle;
    return segment;
  });

  // 生成SVG路径
  const createArcPath = (startAngle: number, endAngle: number, radius: number) => {
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);
    
    const x1 = 100 + radius * Math.cos(startRad);
    const y1 = 100 + radius * Math.sin(startRad);
    const x2 = 100 + radius * Math.cos(endRad);
    const y2 = 100 + radius * Math.sin(endRad);
    
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
    
    return `M 100 100 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-4">
      <h3 className="text-sm font-medium text-white mb-4">分析内容分布</h3>
      
      <div className="flex items-center gap-6">
        {/* 饼图 */}
        <div className="relative">
          <svg width="200" height="200" viewBox="0 0 200 200">
            {segments.map((segment, i) => (
              <path
                key={i}
                d={createArcPath(segment.startAngle, segment.endAngle, 80)}
                fill={segment.color}
                opacity="0.8"
                className="hover:opacity-100 transition-opacity"
              />
            ))}
            {/* 中心圆 */}
            <circle cx="100" cy="100" r="40" fill="#0d1117" />
            <text x="100" y="95" textAnchor="middle" className="fill-white text-lg font-bold">
              {total}
            </text>
            <text x="100" y="115" textAnchor="middle" className="fill-gray-400 text-xs">
              分析项
            </text>
          </svg>
        </div>
        
        {/* 图例 */}
        <div className="flex-1 space-y-2">
          {segments.map((segment, i) => (
            <div key={i} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: segment.color }}
              />
              <span className="text-xs text-gray-300 flex-1">{segment.name}</span>
              <span className="text-xs text-gray-500">{segment.count}</span>
              <span className="text-xs text-gray-600">
                ({Math.round(segment.percentage * 100)}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}