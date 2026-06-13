"use client";

import { useState, useEffect } from "react";
import { Clock, CheckCircle, XCircle, Brain, Calendar } from "lucide-react";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";

interface ReviewItem {
  id: number;
  topic: string;
  category: string;
  mastery_level: number;
  next_review: string;
  review_count: number;
  ease_factor: number;
}

interface ReviewStats {
  total: number;
  mastered: number;
  learning: number;
  new_items: number;
}

export function SpacedRepetition() {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    fetchReview();
  }, []);

  const fetchReview = async () => {
    try {
      const res = await fetch("/api/weakness/spaced-repetition?limit=10");
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setStats(data.stats || null);
      }
    } catch {}
    setLoading(false);
  };

  const handleReview = async (quality: number) => {
    const item = items[currentIdx];
    if (!item) return;

    try {
      await fetch("/api/weakness/spaced-repetition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, quality }),
      });

      // Move to next
      setItems((prev) => prev.filter((_, i) => i !== currentIdx));
      setShowAnswer(false);
      if (currentIdx >= items.length - 1) {
        setCurrentIdx(0);
        fetchReview();
      }
    } catch {}
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500 text-sm">加载复习数据...</div>;
  }

  const currentItem = items[currentIdx];

  return (
    <div className="space-y-4">
      {/* Stats */}
      {stats && stats.total > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "总计", value: stats.total, color: "text-white" },
            { label: "已掌握", value: stats.mastered, color: "text-green-400" },
            { label: "学习中", value: stats.learning, color: "text-yellow-400" },
            { label: "待学习", value: stats.new_items, color: "text-red-400" },
          ].map((s) => (
            <div key={s.label} className="bg-[#0d1117] rounded-lg p-2.5 text-center">
              <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[9px] text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Mastery Progress */}
      {stats && stats.total > 0 && (
        <div>
          <div className="text-[10px] text-gray-500 mb-1">掌握度</div>
          <div className="h-2 bg-[#0d1117] rounded-full flex overflow-hidden">
            <div className="h-full bg-green-500 transition-all" style={{ width: `${(stats.mastered / stats.total) * 100}%` }} />
            <div className="h-full bg-yellow-500 transition-all" style={{ width: `${(stats.learning / stats.total) * 100}%` }} />
          </div>
          <div className="flex justify-between text-[9px] text-gray-600 mt-1">
            <span>已掌握 {Math.round((stats.mastered / stats.total) * 100)}%</span>
            <span>学习中 {Math.round((stats.learning / stats.total) * 100)}%</span>
          </div>
        </div>
      )}

      {/* Review Card */}
      {currentItem ? (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] px-1.5 py-0.5 bg-cyan-500/15 text-cyan-400 rounded">
              {currentItem.category || "综合"}
            </span>
            <span className="text-[10px] text-gray-600">
              复习 {currentItem.review_count} 次
            </span>
            <div className="flex items-center gap-0.5 ml-auto">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    i <= currentItem.mastery_level ? "bg-green-400" : "bg-[#1e293b]"
                  }`}
                />
              ))}
            </div>
          </div>

          <h4 className="text-sm text-white font-medium mb-3">{currentItem.topic}</h4>

          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="w-full py-2.5 bg-indigo-500/20 text-indigo-400 rounded-lg text-sm hover:bg-indigo-500/30 transition-colors"
            >
              显示答案
            </button>
          ) : (
            <div className="space-y-3">
              <div className="bg-[#0d1117] rounded-lg p-3 text-xs text-gray-300">
                <MarkdownRenderer content="(答案内容会从练习记录中获取)" />
              </div>

              <div className="text-xs text-gray-500 text-center">你掌握得怎么样？</div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { quality: 1, label: "忘了", color: "bg-red-500/20 text-red-400 hover:bg-red-500/30" },
                  { quality: 3, label: "模糊", color: "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30" },
                  { quality: 4, label: "记得", color: "bg-green-500/20 text-green-400 hover:bg-green-500/30" },
                  { quality: 5, label: "很熟", color: "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" },
                ].map((q) => (
                  <button
                    key={q.quality}
                    onClick={() => handleReview(q.quality)}
                    className={`py-2 rounded-lg text-xs font-medium transition-colors ${q.color}`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
          <p className="text-sm text-gray-400">今日复习已完成！</p>
          <p className="text-xs text-gray-600 mt-1">明天再来巩固记忆吧</p>
        </div>
      )}

      {/* Next review schedule */}
      {items.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="w-3.5 h-3.5" />
          待复习: {items.length} 项 | 下次复习: {items[0]?.next_review ? new Date(items[0].next_review).toLocaleDateString("zh-CN") : "今天"}
        </div>
      )}
    </div>
  );
}
