import { NextRequest } from "next/server";
import getDb from "@/lib/db";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();
    db.prepare("DELETE FROM jd_analyses WHERE id = ?").run(Number(id));
    return Response.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "删除失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
