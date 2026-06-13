"use client";

import { useState, useEffect } from "react";
import { Play, Globe, Clock, Mic, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import type { Resume, Project } from "@/types";

interface SessionSetupProps {
  onStart: (sessionId: number, config?: { voiceMode?: boolean; coachMode?: boolean }) => void;
}

const styles = [
  { key: "gentle", label: "温柔鼓励型", desc: "友善耐心，像聊天一样轻松" },
  { key: "pressure", label: "高压挑战型", desc: "严肃直接，追问细节" },
  { key: "technical", label: "技术深挖型", desc: "关注底层原理和技术细节" },
  { key: "timed", label: "限时挑战型", desc: "每题限时，考察快速应变" },
  { key: "behavioral", label: "行为面试型", desc: "STAR方法，考察软技能和经验" },
];

export function SessionSetup({ onStart }: SessionSetupProps) {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [resumeId, setResumeId] = useState<number | null>(null);
  const [projectId, setProjectId] = useState<number | null>(null);
  const [style, setStyle] = useState("gentle");
  const [role, setRole] = useState("全栈工程师");
  const [language, setLanguage] = useState("zh");
  const [timePerQuestion, setTimePerQuestion] = useState(90);
  const [voiceMode, setVoiceMode] = useState(false);
  const [coachMode, setCoachMode] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/resume/list")
      .then((r) => r.json())
      .then((d) => setResumes(Array.isArray(d) ? d : []));
    fetch("/api/project/list")
      .then((r) => r.json())
      .then((d) => setProjects(Array.isArray(d) ? d : []));
  }, []);

  const handleStart = async () => {
    setLoading(true);
    try {
      const body: Record<string, unknown> = { resumeId, projectId, style, role, language };
      if (style === "timed") {
        body.timePerQuestion = timePerQuestion;
      }
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onStart(data.id, { voiceMode, coachMode });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "创建失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Language selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          <Globe className="w-4 h-4 inline mr-1" />
          面试语言
        </label>
        <div className="flex gap-2">
          {[
            { key: "zh", label: "中文" },
            { key: "en", label: "English" },
          ].map((l) => (
            <button
              key={l.key}
              onClick={() => {
                setLanguage(l.key);
                if (l.key === "en" && role === "全栈工程师") setRole("Full Stack Engineer");
                if (l.key === "zh" && role === "Full Stack Engineer") setRole("全栈工程师");
              }}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                language === l.key
                  ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/50"
                  : "text-gray-400 border border-[#1e293b] hover:border-[#334155]"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Resume selection */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {language === "en" ? "Resume (optional)" : "选择简历 (可选)"}
        </label>
        <select
          value={resumeId || ""}
          onChange={(e) => setResumeId(e.target.value ? Number(e.target.value) : null)}
          className="w-full px-3 py-2 bg-[#0d1117] border border-[#1e293b] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">{language === "en" ? "No resume" : "不使用简历"}</option>
          {resumes.map((r) => (
            <option key={r.id} value={r.id}>{r.filename}</option>
          ))}
        </select>
      </div>

      {/* Project selection */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {language === "en" ? "Project (optional)" : "选择项目 (可选)"}
        </label>
        <select
          value={projectId || ""}
          onChange={(e) => setProjectId(e.target.value ? Number(e.target.value) : null)}
          className="w-full px-3 py-2 bg-[#0d1117] border border-[#1e293b] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">{language === "en" ? "No project" : "不使用项目"}</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Role */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {language === "en" ? "Target Role" : "目标岗位"}
        </label>
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder={language === "en" ? "Full Stack Engineer" : "全栈工程师"}
          className="w-full px-3 py-2 bg-[#0d1117] border border-[#1e293b] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Style */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {language === "en" ? "Interview Style" : "面试风格"}
        </label>
        <div className="grid grid-cols-2 gap-3">
          {styles.map((s) => (
            <button
              key={s.key}
              onClick={() => setStyle(s.key)}
              className={`p-3 rounded-xl border text-left transition-all ${
                style === s.key
                  ? "border-indigo-500 bg-indigo-500/10"
                  : "border-[#1e293b] hover:border-[#334155]"
              }`}
            >
              <div className="text-sm font-medium text-white">{s.label}</div>
              <div className="text-xs text-gray-500 mt-1">{s.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Timer config (only for timed style) */}
      {style === "timed" && (
        <div className="bg-[#0d1117] border border-[#1e293b] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-orange-400" />
            <span className="text-sm font-medium text-gray-300">时间设置</span>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">每题限时 (秒)</label>
            <div className="flex gap-2">
              {[60, 90, 120, 180].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimePerQuestion(t)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    timePerQuestion === t
                      ? "bg-orange-500/20 text-orange-400 border border-orange-500/50"
                      : "text-gray-400 border border-[#1e293b] hover:border-[#334155]"
                  }`}
                >
                  {t}s
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Voice & Coach mode */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setVoiceMode(!voiceMode)}
          className={`p-3 rounded-xl border text-left transition-all ${
            voiceMode
              ? "border-cyan-500 bg-cyan-500/10"
              : "border-[#1e293b] hover:border-[#334155]"
          }`}
        >
          <div className="flex items-center gap-2">
            <Mic className={`w-4 h-4 ${voiceMode ? "text-cyan-400" : "text-gray-500"}`} />
            <span className="text-sm font-medium text-white">语音面试</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">语音识别 + 语音播报</div>
        </button>
        <button
          onClick={() => setCoachMode(!coachMode)}
          className={`p-3 rounded-xl border text-left transition-all ${
            coachMode
              ? "border-purple-500 bg-purple-500/10"
              : "border-[#1e293b] hover:border-[#334155]"
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className={`w-4 h-4 ${coachMode ? "text-purple-400" : "text-gray-500"}`} />
            <span className="text-sm font-medium text-white">答题教练</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">实时反馈，边答边改进</div>
        </button>
      </div>

      <button
        onClick={handleStart}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl transition-colors disabled:opacity-50"
      >
        <Play className="w-4 h-4" />
        {loading ? (language === "en" ? "Creating..." : "创建中...") : (language === "en" ? "Start Interview" : "开始面试")}
      </button>
    </div>
  );
}
