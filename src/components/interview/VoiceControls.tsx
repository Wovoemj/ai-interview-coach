"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";

interface VoiceControlsProps {
  onTranscript: (text: string) => void;
  onSpeakStart?: () => void;
  onSpeakEnd?: () => void;
  enabled: boolean;
  autoSpeak?: boolean;
}

export function VoiceControls({ onTranscript, onSpeakStart, onSpeakEnd, enabled, autoSpeak = false }: VoiceControlsProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(autoSpeak);
  const [interimText, setInterimText] = useState("");
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (!enabled) return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      setError("当前浏览器不支持语音识别，请使用 Chrome 或 Edge");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "zh-CN";

    recognition.onresult = (event: any) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }
      setInterimText(interim);
      if (final) {
        onTranscript(final);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      if (event.error === "not-allowed") {
        setError("麦克风权限被拒绝，请在浏览器设置中允许麦克风访问");
      } else if (event.error === "no-speech") {
        setInterimText("");
      } else if (event.error === "network") {
        setError("网络错误，语音识别需要网络连接");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    synthRef.current = window.speechSynthesis;

    return () => {
      try { recognition.stop(); } catch {}
      window.speechSynthesis?.cancel();
    };
  }, [enabled, onTranscript]);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;
    setError(null);
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setInterimText("");
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        setError("启动语音识别失败，请刷新页面重试");
      }
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    if (!ttsEnabled || !synthRef.current) return;
    synthRef.current.cancel();
    const cleanText = text.replace(/<<<END>>>/g, "").replace(/[#*`]/g, "").trim();
    if (!cleanText) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "zh-CN";
    utterance.rate = 1.0;
    utterance.onstart = () => { setIsSpeaking(true); onSpeakStart?.(); };
    utterance.onend = () => { setIsSpeaking(false); onSpeakEnd?.(); };
    synthRef.current.speak(utterance);
  }, [ttsEnabled, onSpeakStart, onSpeakEnd]);

  const stopSpeaking = useCallback(() => {
    synthRef.current?.cancel();
    setIsSpeaking(false);
  }, []);

  // Expose speak via ref
  useEffect(() => {
    if (enabled) {
      (window as any).__voiceSpeak = speak;
      (window as any).__voiceStopSpeaking = stopSpeaking;
    }
    return () => {
      delete (window as any).__voiceSpeak;
      delete (window as any).__voiceStopSpeaking;
    };
  }, [enabled, speak, stopSpeaking]);

  if (!enabled) return null;

  return (
    <div className="flex items-center gap-2">
      {/* Microphone toggle */}
      <button
        onClick={toggleListening}
        disabled={!supported}
        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
          isListening
            ? "bg-red-500 text-white animate-pulse"
            : supported
            ? "bg-[#1e293b] text-gray-400 hover:text-white hover:bg-[#334155]"
            : "bg-[#1e293b] text-gray-600 cursor-not-allowed"
        }`}
        title={!supported ? "浏览器不支持语音识别" : isListening ? "停止录音" : "开始语音"}
      >
        {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
      </button>

      {/* TTS toggle */}
      <button
        onClick={() => {
          setTtsEnabled(!ttsEnabled);
          if (ttsEnabled) stopSpeaking();
        }}
        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
          ttsEnabled
            ? "bg-indigo-500/20 text-indigo-400"
            : "bg-[#1e293b] text-gray-400 hover:text-white"
        }`}
        title={ttsEnabled ? "关闭语音播报" : "开启语音播报"}
      >
        {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
      </button>

      {/* Status indicators */}
      {isSpeaking && (
        <div className="flex items-center gap-1.5 text-xs text-indigo-400">
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
          播报中...
        </div>
      )}

      {/* Error display */}
      {error && (
        <div className="text-xs text-red-400 truncate max-w-[200px]" title={error}>
          {error}
        </div>
      )}

      {/* Interim text display */}
      {interimText && (
        <div className="text-xs text-gray-500 italic truncate max-w-[200px]">
          {interimText}...
        </div>
      )}
    </div>
  );
}
