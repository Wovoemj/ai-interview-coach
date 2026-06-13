import { execSync } from "child_process";
import fs from "fs";
import path from "path";

export interface RepoInfo {
  name: string;
  fileTree: string;
  readme: string;
  keyFiles: string;
  localPath: string;
}

const MAX_FILE_SIZE = 50 * 1024; // 50KB per file
const KEY_FILES = [
  "package.json",
  "requirements.txt",
  "go.mod",
  "Cargo.toml",
  "pom.xml",
  "build.gradle",
  "README.md",
  "docker-compose.yml",
  "Dockerfile",
  ".env.example",
  "tsconfig.json",
  "vite.config.ts",
  "next.config.js",
  "next.config.ts",
];

export function cloneRepo(url: string, destDir: string): string {
  fs.mkdirSync(destDir, { recursive: true });
  execSync(`git clone --depth 1 "${url}" "${destDir}"`, {
    timeout: 60000,
    stdio: "pipe",
  });
  return destDir;
}

export function extractRepoInfo(repoPath: string): RepoInfo {
  const name = path.basename(repoPath);
  const fileTree = buildFileTree(repoPath, 0, 3);
  const readme = readReadmeFile(repoPath);
  const keyFiles = collectKeyFiles(repoPath);

  return { name, fileTree, readme, keyFiles, localPath: repoPath };
}

function buildFileTree(dir: string, depth: number, maxDepth: number): string {
  if (depth >= maxDepth) return "";
  let result = "";
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const sorted = entries.sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    for (const entry of sorted) {
      if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "__pycache__") continue;
      const indent = "  ".repeat(depth);
      if (entry.isDirectory()) {
        result += `${indent}${entry.name}/\n`;
        result += buildFileTree(path.join(dir, entry.name), depth + 1, maxDepth);
      } else {
        result += `${indent}${entry.name}\n`;
      }
    }
  } catch {}
  return result;
}

function readReadmeFile(repoPath: string): string {
  const candidates = ["README.md", "readme.md", "README.rst", "README.txt"];
  for (const name of candidates) {
    const p = path.join(repoPath, name);
    if (fs.existsSync(p)) {
      const content = fs.readFileSync(p, "utf-8");
      return content.slice(0, 5000);
    }
  }
  return "";
}

function collectKeyFiles(repoPath: string): string {
  const results: string[] = [];
  for (const filename of KEY_FILES) {
    const p = path.join(repoPath, filename);
    if (fs.existsSync(p)) {
      try {
        const stat = fs.statSync(p);
        if (stat.size <= MAX_FILE_SIZE) {
          const content = fs.readFileSync(p, "utf-8");
          results.push(`=== ${filename} ===\n${content}`);
        }
      } catch {}
    }
  }
  return results.join("\n\n");
}
