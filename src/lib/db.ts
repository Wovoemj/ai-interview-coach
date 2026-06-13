import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "coach.db");

let db: Database.Database;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS config (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS resumes (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      filename    TEXT NOT NULL,
      file_path   TEXT NOT NULL,
      file_type   TEXT NOT NULL,
      raw_text    TEXT,
      ai_summary  TEXT,
      ai_analysis TEXT,
      created_at  TEXT DEFAULT (datetime('now')),
      updated_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT NOT NULL,
      source_type     TEXT NOT NULL,
      source_url      TEXT,
      local_path      TEXT,
      file_tree       TEXT,
      readme_content  TEXT,
      key_files       TEXT,
      ai_analysis     TEXT,
      talking_points  TEXT,
      created_at      TEXT DEFAULT (datetime('now')),
      updated_at      TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS interview_sessions (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      resume_id     INTEGER REFERENCES resumes(id),
      project_id    INTEGER REFERENCES projects(id),
      style         TEXT NOT NULL DEFAULT 'gentle',
      role          TEXT DEFAULT '全栈工程师',
      status        TEXT DEFAULT 'active',
      started_at    TEXT DEFAULT (datetime('now')),
      ended_at      TEXT,
      total_score   REAL,
      report_json   TEXT
    );

    CREATE TABLE IF NOT EXISTS interview_messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL REFERENCES interview_sessions(id),
      role       TEXT NOT NULL,
      content    TEXT NOT NULL,
      score      REAL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS weakness_reports (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id       INTEGER REFERENCES interview_sessions(id),
      weaknesses       TEXT NOT NULL,
      learning_plan    TEXT,
      practice_quizzes TEXT,
      created_at       TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS jd_analyses (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      resume_id         INTEGER NOT NULL REFERENCES resumes(id),
      jd_text           TEXT NOT NULL,
      jd_url            TEXT,
      match_score       REAL,
      match_result_json TEXT,
      created_at        TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS questions (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      company       TEXT DEFAULT '',
      role          TEXT DEFAULT '',
      category      TEXT DEFAULT '',
      difficulty    TEXT DEFAULT 'medium',
      question_text TEXT NOT NULL,
      answer_text   TEXT DEFAULT '',
      explanation   TEXT DEFAULT '',
      tags          TEXT DEFAULT '[]',
      created_at    TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS question_attempts (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id   INTEGER NOT NULL REFERENCES questions(id),
      user_answer   TEXT,
      is_correct    INTEGER DEFAULT 0,
      score         REAL,
      feedback      TEXT,
      attempted_at  TEXT DEFAULT (datetime('now'))
    );
  `);

  // Seed default config if empty
  const count = db.prepare("SELECT COUNT(*) as c FROM config").get() as { c: number };
  if (count.c === 0) {
    const insert = db.prepare("INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)");
    insert.run("llm_base_url", process.env.LLM_BASE_URL || "https://api.openai.com/v1");
    insert.run("llm_api_key", process.env.LLM_API_KEY || "");
    insert.run("llm_model", process.env.LLM_MODEL || "gpt-4o");
  }

  // Migrations: add columns if not exists
  addColumnIfNotExists("interview_sessions", "time_per_question", "INTEGER");
  addColumnIfNotExists("interview_sessions", "total_time_limit", "INTEGER");
  addColumnIfNotExists("interview_sessions", "language", "TEXT DEFAULT 'zh'");
  addColumnIfNotExists("resumes", "ai_optimized", "TEXT");

  // Add indexes for better query performance
  addIndexIfNotExists("idx_interview_messages_session_id", "interview_messages", "session_id");
  addIndexIfNotExists("idx_interview_sessions_resume_id", "interview_sessions", "resume_id");
  addIndexIfNotExists("idx_interview_sessions_project_id", "interview_sessions", "project_id");
  addIndexIfNotExists("idx_weakness_reports_session_id", "weakness_reports", "session_id");
  addIndexIfNotExists("idx_jd_analyses_resume_id", "jd_analyses", "resume_id");
  addIndexIfNotExists("idx_questions_company", "questions", "company");
  addIndexIfNotExists("idx_questions_role", "questions", "role");
  addIndexIfNotExists("idx_questions_category", "questions", "category");
}

function addColumnIfNotExists(table: string, column: string, type: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  }
}

function addIndexIfNotExists(indexName: string, table: string, column: string) {
  const indexes = db.prepare(`PRAGMA index_list(${table})`).all() as { name: string }[];
  if (!indexes.some((i) => i.name === indexName)) {
    db.exec(`CREATE INDEX ${indexName} ON ${table}(${column})`);
  }
}

export function getConfig(key: string): string | undefined {
  const row = getDb().prepare("SELECT value FROM config WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value;
}

export function setConfig(key: string, value: string): void {
  getDb().prepare("INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)").run(key, value);
}

export function getAllConfig(): Record<string, string> {
  const rows = getDb().prepare("SELECT key, value FROM config").all() as { key: string; value: string }[];
  const result: Record<string, string> = {};
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

export default getDb;
