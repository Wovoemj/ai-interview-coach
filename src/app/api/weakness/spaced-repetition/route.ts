import { NextRequest } from "next/server";
import getDb from "@/lib/db";

interface ReviewItem {
  id: number;
  topic: string;
  category: string;
  mastery_level: number;
  next_review: string;
  review_count: number;
  ease_factor: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit")) || 10;

    const db = getDb();

    // Create table if not exists
    db.exec(`
      CREATE TABLE IF NOT EXISTS review_schedule (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        weakness_report_id INTEGER,
        topic TEXT NOT NULL,
        category TEXT DEFAULT '',
        mastery_level REAL DEFAULT 0,
        next_review TEXT DEFAULT (datetime('now')),
        review_count INTEGER DEFAULT 0,
        ease_factor REAL DEFAULT 2.5,
        last_reviewed TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);

    // Get items due for review
    const items = db.prepare(
      `SELECT * FROM review_schedule
       WHERE next_review <= datetime('now')
       ORDER BY next_review ASC
       LIMIT ?`
    ).all(limit) as ReviewItem[];

    // Get mastery stats
    const stats = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN mastery_level >= 4 THEN 1 ELSE 0 END) as mastered,
        SUM(CASE WHEN mastery_level >= 2 AND mastery_level < 4 THEN 1 ELSE 0 END) as learning,
        SUM(CASE WHEN mastery_level < 2 THEN 1 ELSE 0 END) as new_items
      FROM review_schedule
    `).get() as { total: number; mastered: number; learning: number; new_items: number };

    return Response.json({ items, stats });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "查询失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { id, quality } = await request.json(); // quality: 0-5 (SM-2 scale)

    if (id === undefined || quality === undefined) {
      return Response.json({ error: "参数缺失" }, { status: 400 });
    }

    const db = getDb();

    // Get current item
    const item = db.prepare("SELECT * FROM review_schedule WHERE id = ?").get(id) as ReviewItem | undefined;
    if (!item) {
      return Response.json({ error: "记录不存在" }, { status: 404 });
    }

    // SM-2 algorithm
    let easeFactor = item.ease_factor;
    const q = Math.max(0, Math.min(5, quality));

    if (q >= 3) {
      // Correct response
      const intervals = [0, 1, 3, 7, 14, 30]; // days
      const reviewCount = item.review_count + 1;
      const intervalDays = intervals[Math.min(reviewCount, intervals.length - 1)] || 30;
      const nextReview = new Date(Date.now() + intervalDays * 86400000).toISOString();

      easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
      const newMastery = Math.min(5, item.mastery_level + (q === 5 ? 1 : 0.5));

      db.prepare(`
        UPDATE review_schedule
        SET mastery_level = ?, next_review = ?, review_count = ?, ease_factor = ?, last_reviewed = datetime('now')
        WHERE id = ?
      `).run(newMastery, nextReview, reviewCount, easeFactor, id);
    } else {
      // Incorrect - reset
      easeFactor = Math.max(1.3, easeFactor - 0.2);
      db.prepare(`
        UPDATE review_schedule
        SET mastery_level = MAX(0, mastery_level - 1), next_review = datetime('now', '+1 day'),
            review_count = 0, ease_factor = ?, last_reviewed = datetime('now')
        WHERE id = ?
      `).run(easeFactor, id);
    }

    return Response.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "更新失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
