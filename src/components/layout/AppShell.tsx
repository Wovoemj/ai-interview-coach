"use client";

import { Sidebar } from "./Sidebar";
import { Toaster, toast } from "react-hot-toast";
import { useState, useEffect, useRef } from "react";
import { X, Save, Loader2, Key, Globe, Cpu } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [showConfig, setShowConfig] = useState(false);
  const [mounted, setMounted] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showConfig) {
      setMounted(true);
    }
  }, [showConfig]);

  // Move modal to document.body when shown
  useEffect(() => {
    if (mounted && modalRef.current && modalRef.current.parentElement !== document.body) {
      document.body.appendChild(modalRef.current);
    }
  }, [mounted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (modalRef.current && modalRef.current.parentElement === document.body) {
        document.body.removeChild(modalRef.current);
      }
    };
  }, []);

  return (
    <div className="h-screen flex overflow-hidden">
      <Sidebar onOpenConfig={() => setShowConfig(true)} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
      
      {/* Config Modal */}
      <div
        ref={modalRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 9999,
          display: showConfig ? "flex" : "none",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.7)",
          backdropFilter: "blur(8px)",
        }}
      >
        <ConfigModalContent onClose={() => setShowConfig(false)} />
      </div>
      
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "rgba(17, 24, 39, 0.9)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            color: "#e2e8f0",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "12px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3), 0 0 30px rgba(99, 102, 241, 0.08)",
            padding: "12px 16px",
            fontSize: "13px",
            fontWeight: "500",
          },
        }}
      />
    </div>
  );
}

function ConfigModalContent({ onClose }: { onClose: () => void }) {
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        setBaseUrl(data.llm_base_url || "");
        setApiKey(data.llm_api_key || "");
        setModel(data.llm_model || "");
        setLoaded(true);
      });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          llm_base_url: baseUrl,
          llm_api_key: apiKey,
          llm_model: model,
        }),
      });
      toast.success("配置已保存");
      onClose();
    } catch {
      toast.error("保存失败");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-2.5 bg-[#0a0e17] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-200";
  const labelClass = "flex items-center gap-2 text-sm font-medium text-gray-400 mb-2";

  return (
    <div
      className="animate-page-enter"
      style={{
        width: 440,
        maxWidth: "90vw",
        background: "linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: 16,
        padding: 28,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-indigo-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">LLM 配置</h2>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/5 transition-all duration-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6" />

      {/* Form */}
      <div className="flex flex-col gap-5">
        <div>
          <label className={labelClass}>
            <Globe className="w-3.5 h-3.5 text-gray-500" />
            API Base URL
          </label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://api.openai.com/v1"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            <Key className="w-3.5 h-3.5 text-gray-500" />
            API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            <Cpu className="w-3.5 h-3.5 text-gray-500" />
            模型名称
          </label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="gpt-4o"
            className={inputClass}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 mt-8">
        <button
          onClick={onClose}
          className="px-5 py-2.5 text-sm font-medium text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-200 border border-white/5"
        >
          取消
        </button>
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              保存中...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              保存
            </>
          )}
        </button>
      </div>
    </div>
  );
}
