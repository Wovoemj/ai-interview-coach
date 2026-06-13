import getDb from "@/lib/db";
import { cache, CACHE_KEYS } from "@/lib/cache";

export async function GET() {
  // Check cache first
  const cached = cache.get(CACHE_KEYS.INTERVIEWS);
  if (cached) {
    return Response.json(cached);
  }

  const db = getDb();
  const rows = db.prepare("SELECT * FROM interview_sessions ORDER BY started_at DESC").all();

  // Cache for 2 minutes
  cache.set(CACHE_KEYS.INTERVIEWS, rows, 2 * 60 * 1000);

  return Response.json(rows);
}
