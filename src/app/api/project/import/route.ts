import { NextRequest } from "next/server";
import getDb from "@/lib/db";
import { cloneRepo, extractRepoInfo } from "@/lib/github";
import { cache, CACHE_KEYS } from "@/lib/cache";
import path from "path";
import fs from "fs";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const githubUrl = formData.get("github_url") as string | null;
  const file = formData.get("file") as File | null;

  if (!githubUrl && !file) {
    return Response.json({ error: "请提供GitHub链接或上传文件" }, { status: 400 });
  }

  const db = getDb();
  const projectsDir = path.join(process.cwd(), "uploads", "projects");
  fs.mkdirSync(projectsDir, { recursive: true });

  try {
    let repoPath: string;
    let sourceType: "github" | "upload";
    let sourceUrl: string | null = null;
    let projectName = "";

    if (githubUrl) {
      sourceType = "github";
      sourceUrl = githubUrl;
      projectName = githubUrl.split("/").pop()?.replace(".git", "") || "unknown";
      const destDir = path.join(projectsDir, `${Date.now()}-${projectName}`);
      cloneRepo(githubUrl, destDir);
      repoPath = destDir;
    } else {
      sourceType = "upload";
      projectName = file!.name.replace(/\.(zip|tar|gz)$/, "");
      const destDir = path.join(projectsDir, `${Date.now()}-${projectName}`);
      fs.mkdirSync(destDir, { recursive: true });
      const buffer = Buffer.from(await file!.arrayBuffer());
      const ext = file!.name.split(".").pop();
      const filePath = path.join(destDir, file!.name);
      fs.writeFileSync(filePath, buffer);

      if (ext === "zip") {
        const { execSync } = await import("child_process");
        try {
          // Windows: use PowerShell Expand-Archive
          execSync(
            `powershell -Command "Expand-Archive -Path '${filePath}' -DestinationPath '${destDir}' -Force"`,
            { timeout: 60000, stdio: "pipe" }
          );
        } catch {
          // fallback: try unzip (Linux/Mac)
          try {
            execSync(`cd "${destDir}" && unzip -o "${file!.name}"`, { timeout: 30000, stdio: "pipe" });
          } catch {
            // keep the zip as is
          }
        }
      }
      // Check if extracted into a subdirectory
      const entries = fs.readdirSync(destDir, { withFileTypes: true });
      const realEntries = entries.filter(e => !e.name.endsWith('.zip') && e.name !== file!.name);
      if (realEntries.length === 1 && realEntries[0].isDirectory()) {
        repoPath = path.join(destDir, realEntries[0].name);
      } else {
        repoPath = destDir;
      }
    }

    const info = extractRepoInfo(repoPath);

    const result = db
      .prepare(
        `INSERT INTO projects (name, source_type, source_url, local_path, file_tree, readme_content, key_files)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        info.name,
        sourceType,
        sourceUrl,
        info.localPath,
        info.fileTree,
        info.readme,
        info.keyFiles
      );

    // 清除项目缓存
    cache.delete(CACHE_KEYS.PROJECTS);
    
    return Response.json({
      id: result.lastInsertRowid,
      name: info.name,
      source_type: sourceType,
      file_tree: info.fileTree,
      readme_content: info.readme,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "导入失败";
    return Response.json({ error: msg }, { status: 500 });
  }
}
