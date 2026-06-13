interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private defaultTTL = 5 * 60 * 1000; // 5 minutes

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() - entry.timestamp > this.defaultTTL) {
      this.store.delete(key);
      return null;
    }

    return entry.data as T;
  }

  set<T>(key: string, data: T, ttl?: number): void {
    this.store.set(key, {
      data,
      timestamp: Date.now(),
    });

    // Auto cleanup after TTL
    if (ttl) {
      setTimeout(() => {
        this.store.delete(key);
      }, ttl);
    }
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  // Clear all keys matching a pattern
  clearPattern(pattern: string): void {
    const regex = new RegExp(pattern);
    for (const key of this.store.keys()) {
      if (regex.test(key)) {
        this.store.delete(key);
      }
    }
  }
}

export const cache = new MemoryCache();

// Cache keys
export const CACHE_KEYS = {
  RESUMES: "resumes:list",
  PROJECTS: "projects:list",
  INTERVIEWS: "interviews:history",
  DASHBOARD_STATS: "dashboard:stats",
  WEAKNESS_REPORT: (sessionId: string) => `weakness:report:${sessionId}`,
  RESUME_ANALYSIS: (id: number) => `resume:analysis:${id}`,
  PROJECT_ANALYSIS: (id: number) => `project:analysis:${id}`,
} as const;
