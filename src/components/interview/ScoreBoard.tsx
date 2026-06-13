"use client";

import { Clock, MessageSquare, BarChart3, Target } from "lucide-react";

interface ScoreBoardProps {
  messageCount: number;
  elapsed: number;
  language?: string;
}

export function ScoreBoard({ messageCount, elapsed, language = "zh" }: ScoreBoardProps) {
  const isEn = language === "en";

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const rounds = Math.floor(messageCount / 2);
  const progressPercent = Math.min(100, (messageCount / 30) * 100);

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-lg flex items-center justify-center">
          <BarChart3 className="w-4 h-4 text-indigo-400" />
        </div>
        <h3 className="text-sm font-medium text-white">{isEn ? "Interview Status" : "面试状态"}</h3>
      </div>

      {/* Stats */}
      <div className="space-y-4">
        {/* Time */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-[#1e293b] rounded-lg flex items-center justify-center">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="flex-1">
            <div className="text-xs text-gray-500">{isEn ? "Elapsed" : "已进行"}</div>
            <div className="text-sm font-mono text-white">{formatTime(elapsed)}</div>
          </div>
        </div>

        {/* Rounds */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-[#1e293b] rounded-lg flex items-center justify-center">
            <MessageSquare className="w-3.5 h-3.5 text-green-400" />
          </div>
          <div className="flex-1">
            <div className="text-xs text-gray-500">{isEn ? "Rounds" : "对话轮次"}</div>
            <div className="text-sm text-white">{rounds}</div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-[#1e293b] rounded-lg flex items-center justify-center">
            <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="flex-1">
            <div className="text-xs text-gray-500">{isEn ? "Messages" : "消息数"}</div>
            <div className="text-sm text-white">{messageCount}</div>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="pt-3 border-t border-[#1e293b]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Target className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs text-gray-400">{isEn ? "Progress" : "面试进度"}</span>
          </div>
          <span className="text-xs text-indigo-400">{Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full bg-[#0d1117] rounded-full h-2">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="text-xs text-gray-600 mt-2">{isEn ? "Recommended 10-15 rounds" : "建议 10-15 轮"}</div>
      </div>
    </div>
  );
}
