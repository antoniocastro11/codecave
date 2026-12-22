import { readdirSync, readFileSync, statSync, type Dirent } from "node:fs";
import { extname, join, relative } from "node:path";

const SKIP = ["node_modules", "bin", "obj", "target", "dist", "__pycache__", "venv"];
const LANGS: Record<string, [string, string]> = {
  cs: ["C#", "csharp"], py: ["Python", "python"], js: ["JavaScript", "js"], ts: ["TypeScript", "ts"],
  java: ["Java", "java"], c: ["C", "c"], cpp: ["C++", "cpp"], go: ["Go", "go"], rs: ["Rust", "rust"],
  rb: ["Ruby", "ruby"], php: ["PHP", "php"], kt: ["Kotlin", "kotlin"], swift: ["Swift", "swift"],
  sql: ["SQL", "sql"], sh: ["Shell", "bash"], ps1: ["PowerShell", "powershell"], html: ["HTML", "html"],
  css: ["CSS", "css"], json: ["JSON", "json"], yml: ["YAML", "yaml"], yaml: ["YAML", "yaml"], txt: ["Texto", "txt"],
};

export function codeFiles(root: string) {
  const out: { id: string; title: string; language: string; lang: string; body: string; mtime: Date; path: string }[] = [];
  const ids = new Set<string>();
  const walk = (dir: string) => {
    let found: Dirent[];
    try {
      found = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const f of found) {
      if (f.name.startsWith(".")) continue;
      const path = join(dir, f.name);
      if (f.isDirectory()) {
        if (!SKIP.includes(f.name)) walk(path);
        continue;
      }
      const ext = extname(f.name).slice(1).toLowerCase();
      if (!f.isFile() || ext === "md" || ext === "mdx") continue;
      const stat = statSync(path);
      if (stat.size > 200_000) continue;
      const body = readFileSync(path, "utf8");
      if (body.includes("\0")) continue;
      let id = relative(root, path).replace(/[^\p{L}\p{N}/_-]+/gu, "-");
      while (ids.has(id)) id += "-2";
      ids.add(id);
      const [language, lang] = LANGS[ext] ?? [ext.toUpperCase() || "Texto", "txt"];
      out.push({ id, title: f.name, language, lang, body, mtime: stat.mtime, path });
    }
  };
  walk(root);
  return out;
}
