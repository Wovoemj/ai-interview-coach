import { NextRequest } from "next/server";
import getDb from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const company = searchParams.get("company") || "";
    const role = searchParams.get("role") || "";
    const category = searchParams.get("category") || "";
    const difficulty = searchParams.get("difficulty") || "";

    const db = getDb();
    let sql = "SELECT * FROM questions WHERE 1=1";
    const params: string[] = [];

    if (company) {
      sql += " AND company = ?";
      params.push(company);
    }
    if (role) {
      sql += " AND role = ?";
      params.push(role);
    }
    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }
    if (difficulty) {
      sql += " AND difficulty = ?";
      params.push(difficulty);
    }

    sql += " ORDER BY created_at DESC";

    const questions = db.prepare(sql).all(...params);
    return Response.json(questions);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "查询失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
