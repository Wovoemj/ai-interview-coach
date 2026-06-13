import getDb from "@/lib/db";
import fs from "fs";
import { cache, CACHE_KEYS } from "@/lib/cache";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  const resume = db.prepare("SELECT * FROM resumes WHERE id = ?").get(id) as {
    id: number;
    file_path: string;
  } | undefined;

  if (!resume) {
    return Response.json({ error: "简历不存在" }, { status: 404 });
  }

  // Unlink sessions referencing this resume
  db.prepare("UPDATE interview_sessions SET resume_id = NULL WHERE resume_id = ?").run(id);

  // Delete file
  if (resume.file_path && fs.existsSync(resume.file_path)) {
    try { fs.unlinkSync(resume.file_path); } catch {}
  }

  db.prepare("DELETE FROM resumes WHERE id = ?").run(id);

  // Clear cache
  cache.delete(CACHE_KEYS.RESUMES);

  return Response.json({ ok: true });
}
