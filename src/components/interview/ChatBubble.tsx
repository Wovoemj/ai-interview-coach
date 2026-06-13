"use client";

import { User, Bot } from "lucide-react";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  score?: number | null;
  language?: string;
}

export function ChatBubble({ role, content, score, language = "zh" }: ChatBubbleProps) {
  const isUser = role === "user";
  const isEn = language === "en";

  // Filter out <<<END>>> marker from displayed content
  const displayContent = content.replace(/<<<END>>>/g, "").trim();

  if (!displayContent) return null;

  return (
    <div
      className={`flex gap-3 animate-bubble-in ${isUser ? "flex-row-reverse" : ""}`}
      role="article"
      aria-label={isUser ? (isEn ? "Your answer" : "你的回答") : (isEn ? "Interviewer's question" : "面试官的问题")}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser ? "bg-indigo-500/20" : "bg-emerald-500/20"
        }`}
      >
        {isUser ? (
          <User className="w-4 h-4 text-indigo-400" aria-hidden="true" />
        ) : (
          <Bot className="w-4 h-4 text-emerald-400" aria-hidden="true" />
        )}
      </div>
      <div className={`max-w-[80%] md:max-w-[75%] ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-indigo-500/20 text-gray-200 rounded-tr-sm"
              : "bg-[#1e293b] text-gray-200 rounded-tl-sm"
          }`}
        >
          {isUser ? displayContent : <MarkdownRenderer content={displayContent} />}
        </div>
        {/* Score only shown on user messages (their answers are rated) */}
        {isUser && typeof score === "number" && score > 0 && (
          <div className="text-xs text-gray-500 mt-1" aria-label={`${isEn ? "Score" : "回答评分"} ${score} out of 10`}>
            {isEn ? "Score" : "回答评分"}:{" "}
            <span className={score >= 7 ? "text-green-400" : score >= 5 ? "text-yellow-400" : "text-red-400"}>
              {score}/10
            </span>
            <span className="ml-1 text-gray-600">
              {score >= 8 ? "🎉" : score >= 6 ? "👍" : "💪"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
