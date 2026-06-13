"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Square, Bot, Sparkles, Brain } from "lucide-react";
import { ChatBubble } from "./ChatBubble";
import { CountdownTimer } from "./CountdownTimer";
import { VoiceControls } from "./VoiceControls";
import { CoachFeedback } from "./CoachFeedback";
import { DeepCoachPanel } from "./DeepCoachPanel";
import toast from "react-hot-toast";

interface Message {
  role: "user" | "assistant";
  content: string;
  score?: number | null;
}

interface CoachResult {
  quality_score: number;
  strengths: string[];
  improvements: string[];
  follow_up_hint: string;
  keyword_missing: string[];
}

interface DeepCoachResult {
  star_analysis: any;
  confidence_score: number;
  speaking_pace: string;
  structure_score: number;
  improved_answer: string;
  answer_template: string;
  key_points_hit: string[];
  key_points_missed: string[];
  one_line_feedback: string;
}

interface ChatAreaProps {
  sessionId: number;
  onEnd: () => void;
  timePerQuestion?: number | null;
  language?: string;
  onMessageCountChange?: (count: number) => void;
  voiceMode?: boolean;
  coachMode?: boolean;
  role?: string;
}

export function ChatArea({ sessionId, onEnd, timePerQuestion, language = "zh", onMessageCountChange, voiceMode = false, coachMode = false, role }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [coachFeedback, setCoachFeedback] = useState<CoachResult | null>(null);
  const [showCoach, setShowCoach] = useState(false);
  const [deepCoachResult, setDeepCoachResult] = useState<DeepCoachResult | null>(null);
  const [showDeepCoach, setShowDeepCoach] = useState(false);
  const [deepCoaching, setDeepCoaching] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastQuestionRef = useRef<string>("");

  const isEn = language === "en";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, coachFeedback]);

  // Update message count
  useEffect(() => {
    onMessageCountChange?.(messages.length);
  }, [messages.length, onMessageCountChange]);

  // Load existing messages or auto-start interview
  useEffect(() => {
    const controller = new AbortController();

    const loadOrStart = async () => {
      try {
        // First, try to load existing messages from DB
        const historyRes = await fetch(`/api/interview/${sessionId}/messages`, {
          signal: controller.signal,
        });
        if (historyRes.ok) {
          const history: { role: string; content: string; score: number | null }[] = await historyRes.json();
          if (history.length > 0) {
            // Restore existing conversation
            setMessages(history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content, score: m.score })));
            // Track last question for coach
            const lastAssistant = [...history].reverse().find((m) => m.role === "assistant");
            if (lastAssistant) lastQuestionRef.current = lastAssistant.content;
            return;
          }
        }
      } catch {
        // Ignore fetch errors, fall through to auto-start
      }
      if (controller.signal.aborted) return;

      // No existing messages — auto-start the interview
      setIsStreaming(true);
      try {
        const res = await fetch("/api/interview/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, messages: [] }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errorMsg = `HTTP ${res.status}`;
          try {
            const data = await res.json();
            errorMsg = data.error || errorMsg;
          } catch {}
          throw new Error(errorMsg);
        }

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let assistantContent = "";
        let buffer = "";

        setMessages([{ role: "assistant", content: "" }]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "content") {
                assistantContent += data.data;
                setMessages([{ role: "assistant", content: assistantContent }]);
              } else if (data.type === "error") {
                throw new Error(data.data);
              }
            } catch (e) {
              if (e instanceof Error && e.message !== "JSON.parse error") {
                throw e;
              }
            }
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setMessages([{ role: "assistant", content: `[Error: ${err.message}]` }]);
        }
      } finally {
        setIsStreaming(false);
      }
    };

    loadOrStart();

    return () => controller.abort();
  }, [sessionId]);

  // Detect new assistant message to start timer and track question
  useEffect(() => {
    if (!timePerQuestion) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg?.role === "assistant" && lastMsg.content && isStreaming === false) {
      setTimerActive(true);
      setTimeUp(false);
      lastQuestionRef.current = lastMsg.content;
      // Auto speak when TTS is enabled
      if ((window as any).__voiceSpeak) {
        (window as any).__voiceSpeak(lastMsg.content);
      }
    }
  }, [messages, isStreaming, timePerQuestion, voiceMode]);

  const handleTimeUp = useCallback(() => {
    setTimeUp(true);
    setTimerActive(false);
  }, []);

  const fetchCoachFeedback = async (question: string, answer: string) => {
    if (!coachMode) return;
    try {
      const res = await fetch("/api/interview/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, role }),
      });
      if (res.ok) {
        const data = await res.json();
        setCoachFeedback(data);
        setShowCoach(true);
      }
    } catch { /* ignore */ }
  };

  const fetchDeepCoach = async (question: string, answer: string) => {
    setDeepCoaching(true);
    try {
      const res = await fetch("/api/interview/deep-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, role, language }),
      });
      if (res.ok) {
        const data = await res.json();
        setDeepCoachResult(data);
        setShowDeepCoach(true);
      }
    } catch { /* ignore */ }
    finally { setDeepCoaching(false); }
  };

  const sendMessage = async (textOverride?: string) => {
    const text = textOverride || input.trim();
    if (!text || isStreaming) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);
    setTimerActive(false);
    setTimeUp(false);
    setShowCoach(false);
    setCoachFeedback(null);
    setShowDeepCoach(false);
    setDeepCoachResult(null);

    // Fetch coach feedback for previous Q&A pair
    if (coachMode && lastQuestionRef.current && text) {
      fetchCoachFeedback(lastQuestionRef.current, text);
    }

    const allMessages = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      abortRef.current = new AbortController();
      const res = await fetch("/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, messages: allMessages }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";
      let buffer = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "content") {
              assistantContent += data.data;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: "assistant",
                  content: assistantContent,
                };
                return updated;
              });
            } else if (data.type === "done") {
              if (assistantContent.includes("<<<END>>>")) {
                onEnd();
              }
            } else if (data.type === "error") {
              throw new Error(data.data);
            }
          } catch (e) {
            if (e instanceof Error && e.message !== "JSON.parse error") {
              throw e;
            }
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `[Error: ${err.message}]` },
        ]);
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleEndClick = () => {
    const userMsgCount = messages.filter((m) => m.role === "user").length;
    if (userMsgCount === 0) {
      toast.error(isEn ? "Please answer at least one question before ending" : "请先回答至少一个问题再结束面试");
      return;
    }
    onEnd();
  };

  const handleVoiceTranscript = useCallback((text: string) => {
    setInput((prev) => prev + text);
  }, []);

  return (
    <div className="flex flex-col h-full w-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                <span className="text-white text-lg">🤖</span>
              </div>
            </div>
            <h3 className="text-lg font-medium text-white mb-2">
              {isEn ? "Interview Ready" : "面试准备就绪"}
            </h3>
            <p className="text-sm text-gray-400 text-center leading-relaxed">
              {isEn 
                ? "The AI interviewer will begin asking questions shortly. Prepare to demonstrate your skills and experience."
                : "AI面试官即将开始提问，请准备好展示你的技能和经验。面试过程中，你可以随时请求深度分析和反馈。"
              }
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs text-gray-500">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
              <span>{isEn ? "Waiting for interviewer..." : "等待面试官启动..."}</span>
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {isStreaming && messages.length > 0 && messages[messages.length - 1].role === "assistant" && !messages[messages.length - 1].content && (
          <div className="flex gap-3 animate-bubble-in">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-emerald-500/20">
              <Bot className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="bg-[#1e293b] rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5">
              <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
              <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
              <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatBubble key={i} role={msg.role} content={msg.content} score={msg.score} language={language} />
        ))}

        {/* Coach Feedback */}
        {showCoach && coachFeedback && (
          <CoachFeedback feedback={coachFeedback} visible={showCoach} />
        )}

        {/* Deep Coach Panel */}
        {showDeepCoach && deepCoachResult && (
          <DeepCoachPanel result={deepCoachResult} />
        )}

        {/* Deep Coach Button */}
        {!showDeepCoach && !deepCoaching && coachMode && messages.length >= 4 && (
          <div className="flex justify-center">
            <button
              onClick={() => {
                const lastQ = messages.filter((m) => m.role === "assistant").slice(-1)[0];
                const lastA = messages.filter((m) => m.role === "user").slice(-1)[0];
                if (lastQ && lastA) fetchDeepCoach(lastQ.content, lastA.content);
              }}
              className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 bg-purple-500/10 px-3 py-1.5 rounded-full transition-colors"
            >
              <Brain className="w-3.5 h-3.5" />
              深度 STAR 分析
            </button>
          </div>
        )}
        {deepCoaching && (
          <div className="flex justify-center">
            <div className="flex items-center gap-2 text-xs text-purple-400 bg-purple-500/10 px-3 py-1.5 rounded-full">
              <div className="w-3 h-3 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin" />
              深度分析中...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Timer (only when timed mode) */}
      {timePerQuestion && timerActive && (
        <div className="px-4 py-2 border-t border-[#1e293b]">
          <CountdownTimer
            seconds={timePerQuestion}
            active={timerActive}
            onTimeUp={handleTimeUp}
          />
          {timeUp && (
            <div className="text-xs text-red-400 mt-1 text-center">
              {isEn ? "Time's up! Please submit your answer." : "时间到！请提交你的回答。"}
            </div>
          )}
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-[#1e293b] p-4 bg-[#0d1117]/50">
        {/* Voice controls - always show */}
        <div className="flex items-center justify-between mb-3">
          <VoiceControls
            onTranscript={handleVoiceTranscript}
            enabled={true}
            autoSpeak={voiceMode}
          />
          {coachMode && (
            <div className="flex items-center gap-1.5 text-xs text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              答题教练已开启
            </div>
          )}
        </div>

        <div className="flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isStreaming
                ? (isEn ? "Interviewer is thinking..." : "面试官正在思考...")
                : voiceMode
                ? (isEn ? "Or type your answer..." : "或直接输入回答...")
                : (isEn ? "Type your answer..." : "输入你的回答...")
              }
              disabled={isStreaming}
              rows={2}
              aria-label={isEn ? "Type your answer" : "输入你的回答"}
              className="w-full px-4 py-3 bg-[#111827] border border-[#1e293b] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 resize-none disabled:opacity-50 min-h-[48px] transition-all duration-200"
            />
            {isStreaming && (
              <div className="absolute right-3 top-3 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                <span className="text-xs text-indigo-400">思考中</span>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isStreaming}
              className="w-11 h-11 flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white rounded-xl transition-all duration-200 disabled:opacity-50 hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5"
            >
              <Send className="w-4 h-4" />
            </button>
            <button
              onClick={handleEndClick}
              disabled={isStreaming}
              className="w-11 h-11 flex items-center justify-center bg-[#1e293b] hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-xl transition-all duration-200 disabled:opacity-50 border border-[#334155] hover:border-red-500/30"
              title={isEn ? "End interview" : "结束面试"}
            >
              <Square className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Help text */}
        <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-500">⏎</span>
            <span>发送</span>
            <span className="mx-1">·</span>
            <span>⇧⏎</span>
            <span>换行</span>
          </div>
          <div className="flex items-center gap-1.5">
            {coachMode && (
              <>
                <span className="text-purple-400">💡</span>
                <span>教练模式已开启</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
