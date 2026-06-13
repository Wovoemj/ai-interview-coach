import fs from "fs";
import path from "path";

export async function extractTextFromFile(filePath: string, fileType: string): Promise<string> {
  if (fileType === "pdf") {
    return extractPdfText(filePath);
  }
  if (fileType === "text") {
    return fs.readFileSync(filePath, "utf-8");
  }
  if (fileType === "image") {
    return extractImageBase64(filePath);
  }
  return "";
}

async function extractPdfText(filePath: string): Promise<string> {
  const { extractText } = await import("unpdf");
  const buffer = fs.readFileSync(filePath);
  const uint8 = new Uint8Array(buffer);
  const result = await extractText(uint8);
  const pages = result.text;
  if (Array.isArray(pages)) {
    return pages.join("\n");
  }
  return String(pages);
}

function extractImageBase64(filePath: string): Promise<string> {
  const buffer = fs.readFileSync(filePath);
  const base64 = buffer.toString("base64");
  const ext = path.extname(filePath).toLowerCase();
  const mimeType = ext === ".png" ? "image/png" : "image/jpeg";
  return Promise.resolve(`data:${mimeType};base64,${base64}`);
}

export function getFileType(filename: string): "pdf" | "image" | "text" {
  const ext = filename.toLowerCase().split(".").pop();
  if (ext === "pdf") return "pdf";
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext || "")) return "image";
  return "text";
}
