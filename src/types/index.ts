export interface Config {
  key: string;
  value: string;
}

export interface Resume {
  id: number;
  filename: string;
  file_path: string;
  file_type: "pdf" | "image" | "text";
  raw_text: string | null;
  ai_summary: string | null;
  ai_analysis: string | null;
  ai_optimized: string | null;
  created_at: string;
  updated_at: string;
}

export interface ResumeAnalysis {
  overall_score: number;
  ats_score: number;
  formatting_issues: { issue: string; severity: string; suggestion: string }[];
  content_gaps: { gap: string; suggestion: string }[];
  keyword_suggestions: string[];
  highlight_strengths: string[];
  improvement_suggestions: { category: string; detail: string }[];
  one_line_summary: string;
}

export interface Project {
  id: number;
  name: string;
  source_type: "github" | "upload";
  source_url: string | null;
  local_path: string | null;
  file_tree: string | null;
  readme_content: string | null;
  key_files: string | null;
  ai_analysis: string | null;
  talking_points: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectAnalysis {
  architecture_summary: string;
  tech_stack_detail: { name: string; purpose: string; depth: string }[];
  design_patterns: string[];
  strengths: string[];
  potential_weaknesses: string[];
  interview_questions: {
    question: string;
    difficulty: string;
    category: string;
    expected_answer_outline: string;
    talking_point: string;
  }[];
  talking_points: string[];
  improvement_suggestions: string[];
}

export interface InterviewSession {
  id: number;
  resume_id: number | null;
  project_id: number | null;
  style: "gentle" | "pressure" | "technical" | "timed";
  role: string;
  status: "active" | "completed" | "abandoned";
  started_at: string;
  ended_at: string | null;
  total_score: number | null;
  report_json: string | null;
  time_per_question: number | null;
  total_time_limit: number | null;
  language: string;
}

export interface InterviewMessage {
  id: number;
  session_id: number;
  role: "user" | "assistant";
  content: string;
  score: number | null;
  created_at: string;
}

export interface InterviewReport {
  overall_score: number;
  grade: string;
  dimensions: {
    technical_knowledge: { score: number; comment: string };
    problem_solving: { score: number; comment: string };
    communication: { score: number; comment: string };
    project_depth: { score: number; comment: string };
    system_design: { score: number; comment: string };
  };
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  summary: string;
  pass_probability: number;
}

export interface WeaknessReport {
  id: number;
  session_id: number;
  weaknesses: string;
  learning_plan: string | null;
  practice_quizzes: string | null;
  created_at: string;
}

export interface WeaknessItem {
  category: string;
  severity: number;
  description: string;
  evidence: string;
  impact: string;
}

export interface LearningPlanItem {
  topic: string;
  priority: string;
  resources: { type: string; title: string; url: string }[];
  estimated_hours: number;
  key_concepts: string[];
}

export interface PracticeQuiz {
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  related_weakness: string;
  difficulty: string;
}

export interface ResumeOptimization {
  optimized_text: string;
  changes_made: {
    section: string;
    original: string;
    improved: string;
    reason: string;
  }[];
}

// ===== JD 匹配分析 =====

export interface JDAnalysisRecord {
  id: number;
  resume_id: number;
  jd_text: string;
  jd_url: string | null;
  match_score: number | null;
  match_result_json: string | null;
  created_at: string;
}

export interface JDAnalysis {
  match_score: number;
  keyword_match_rate: number;
  experience_match: string;
  skill_match: {
    skill: string;
    required: boolean;
    candidate_has: boolean;
    level: string;
  }[];
  gap_analysis: {
    area: string;
    severity: string;
    suggestion: string;
  }[];
  interview_focus: string[];
  tailored_resume_tips: string[];
  summary: string;
}

// ===== 智能题库 =====

export interface Question {
  id: number;
  company: string;
  role: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  question_text: string;
  answer_text: string;
  explanation: string;
  tags: string;
  created_at: string;
}

// ===== JD 职位推荐 =====

export interface JDRecommendation {
  position: string;
  match_score: number;
  reason: string;
  match_keywords: string[];
  gap_keywords: string[];
  suggestion: string;
}

export interface JDRecommendResult {
  recommendations: JDRecommendation[];
  summary: string;
}

