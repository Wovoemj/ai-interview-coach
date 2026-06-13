import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { extractTextFromFile, getFileType } from "@/lib/file-parser";
import path from "path";
import fs from "fs";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let file: File | null = null;
    let textContent: string | null = null;

    if (contentType.includes("application/json")) {
      const body = await request.json();
      textContent = body.text || null;
    } else {
      const formData = await request.formData();
      file = formData.get("file") as File | null;
    }

    if (!file && !textContent) {
      return Response.json({ error: "请上传文件或粘贴文本" }, { status: 400 });
    }

    const db = getDb();
    const uploadsDir = path.join(process.cwd(), "uploads", "resumes");
    fs.mkdirSync(uploadsDir, { recursive: true });

    let filePath = "";
    let filename = "";
    let fileType: "pdf" | "image" | "text" = "text";
    let rawText = "";

    if (file) {
      filename = file.name;
      fileType = getFileType(filename);
      const ext = filename.split(".").pop() || "txt";
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      filePath = path.join(uploadsDir, uniqueName);

      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(filePath, buffer);

      if (fileType !== "image") {
        rawText = await extractTextFromFile(filePath, fileType);
      } else {
        rawText = "[图片简历 - 将通过AI视觉能力分析]";
      }
    } else {
      filename = "粘贴文本";
      fileType = "text";
      rawText = textContent || "";
      filePath = "";
    }

    const result = db
      .prepare(
        "INSERT INTO resumes (filename, file_path, file_type, raw_text) VALUES (?, ?, ?, ?)"
      )
      .run(filename, filePath, fileType, rawText);

    return Response.json({
      id: result.lastInsertRowid,
      filename,
      file_type: fileType,
      raw_text: rawText,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return Response.json({ error: err instanceof Error ? err.message : "服务器错误" }, { status: 500 });
  }
}
