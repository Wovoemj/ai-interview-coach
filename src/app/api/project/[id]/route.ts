import getDb from "@/lib/db";
import fs from "fs";
import { cache, CACHE_KEYS } from "@/lib/cache";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as {
    id: number;
    local_path: string;
  } | undefined;

  if (!project) {
    return Response.json({ error: "项目不存在" }, { status: 404 });
  }

  // Unlink sessions
  db.prepare("UPDATE interview_sessions SET project_id = NULL WHERE project_id = ?").run(id);

  // Delete directory
  if (project.local_path && fs.existsSync(project.local_path)) {
    try { fs.rmSync(project.local_path, { recursive: true, force: true }); } catch {}
  }

  db.prepare("DELETE FROM projects WHERE id = ?").run(id);

  // Clear cache
  cache.delete(CACHE_KEYS.PROJECTS);

  return Response.json({ ok: true });
}
