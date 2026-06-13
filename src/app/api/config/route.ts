import { getAllConfig, setConfig } from "@/lib/db";

export async function GET() {
  return Response.json(getAllConfig());
}

export async function PUT(request: Request) {
  const body = await request.json();
  for (const [key, value] of Object.entries(body)) {
    if (typeof value === "string") {
      setConfig(key, value);
    }
  }
  return Response.json({ ok: true });
}
