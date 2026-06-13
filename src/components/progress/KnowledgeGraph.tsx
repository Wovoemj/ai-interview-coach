"use client";

interface KnowledgeGraphProps {
  data: { dimension: string; score: number; sessions: number }[];
}

const KNOWLEDGE_EDGES: Record<string, string[]> = {
  technical_knowledge: ["problem_solving", "system_design"],
  problem_solving: ["technical_knowledge", "system_design"],
  communication: ["project_depth"],
  project_depth: ["technical_knowledge", "communication"],
  system_design: ["technical_knowledge", "problem_solving"],
};

const LABELS: Record<string, string> = {
  technical_knowledge: "技术知识",
  problem_solving: "问题解决",
  communication: "沟通表达",
  project_depth: "项目理解",
  system_design: "系统设计",
};

const COLORS: Record<string, string> = {
  technical_knowledge: "#6366f1",
  problem_solving: "#22d3ee",
  communication: "#34d399",
  project_depth: "#f59e0b",
  system_design: "#f472b6",
};

export function KnowledgeGraph({ data }: KnowledgeGraphProps) {
  if (data.length === 0) return null;

  const size = 280;
  const center = size / 2;
  const radius = 90;

  // Position nodes in a circle
  const nodePositions: Record<string, { x: number; y: number }> = {};
  data.forEach((d, i) => {
    const angle = (2 * Math.PI * i) / data.length - Math.PI / 2;
    nodePositions[d.dimension] = {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  });

  // Draw edges
  const edges: { from: string; to: string }[] = [];
  const seen = new Set<string>();
  for (const [from, tos] of Object.entries(KNOWLEDGE_EDGES)) {
    for (const to of tos) {
      const key = [from, to].sort().join("-");
      if (!seen.has(key) && nodePositions[from] && nodePositions[to]) {
        seen.add(key);
        edges.push({ from, to });
      }
    }
  }

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-5">
      <h3 className="text-sm font-medium text-white mb-4">知识图谱</h3>
      <div className="flex justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Edges */}
          {edges.map((e, i) => {
            const from = nodePositions[e.from];
            const to = nodePositions[e.to];
            return (
              <line
                key={i}
                x1={from.x} y1={from.y}
                x2={to.x} y2={to.y}
                stroke="#1e293b"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            );
          })}

          {/* Nodes */}
          {data.map((d) => {
            const pos = nodePositions[d.dimension];
            if (!pos) return null;
            const score = d.score;
            const r = 8 + (score / 100) * 12;
            const color = COLORS[d.dimension] || "#6366f1";

            return (
              <g key={d.dimension}>
                {/* Glow */}
                <circle cx={pos.x} cy={pos.y} r={r + 4} fill={color} opacity={0.15} />
                {/* Node */}
                <circle cx={pos.x} cy={pos.y} r={r} fill={color} opacity={0.8} stroke="#0d1117" strokeWidth="2" />
                {/* Score */}
                <text x={pos.x} y={pos.y + 1} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="10" fontWeight="bold">
                  {score}
                </text>
                {/* Label */}
                <text x={pos.x} y={pos.y + r + 14} textAnchor="middle" fill="#9ca3af" fontSize="10">
                  {LABELS[d.dimension] || d.dimension}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-3 mt-3">
        {data.map((d) => (
          <div key={d.dimension} className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[d.dimension] }} />
            {LABELS[d.dimension] || d.dimension} ({d.sessions}次)
          </div>
        ))}
      </div>
    </div>
  );
}
