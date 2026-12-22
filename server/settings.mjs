import { existsSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { isIP } from "node:net";
import { pathToFileURL } from "node:url";
import { parseEnv } from "node:util";

const envFile = () => process.env.ENV_FILE || ".env";
const browseRoot = () => realpathSync(process.env.BROWSE_ROOT || homedir());

export function readEnv() {
  try {
    return parseEnv(readFileSync(envFile(), "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return {};
    throw e;
  }
}

export function contentDirs() {
  const env = readEnv();
  const root = env.NOTES_DIR || process.env.CONTENT_DIR || env.CONTENT_DIR || "./content-example";
  const structured = existsSync(join(root, "study")) || existsSync(join(root, "gym"));
  return {
    root,
    study: structured ? join(root, "study") : root,
    gym: env.GYM_DIR || (existsSync(join(root, "gym")) ? join(root, "gym") : null),
    boards: env.WHITEBOARDS_DIR || join(root, "whiteboards"),
  };
}

function inside(path) {
  const root = browseRoot();
  const real = realpathSync(resolve(path || root));
  if (real !== root && !real.startsWith(root + sep)) throw new Error("Pasta fora da área permitida.");
  if (!statSync(real).isDirectory()) throw new Error("Não é uma pasta.");
  return real;
}

export function listDirs(path) {
  const current = inside(path);
  const entries = readdirSync(current, { withFileTypes: true }).filter(
    (d) => !d.name.startsWith(".") && d.name !== "node_modules",
  );
  const names = (keep) => entries.filter(keep).map((d) => d.name).sort((a, b) => a.localeCompare(b, "pt-BR"));
  return {
    path: current,
    root: browseRoot(),
    dirs: names((d) => d.isDirectory()),
    files: names((d) => d.isFile()),
  };
}

export function save(key, value) {
  if (!["NOTES_DIR", "GYM_DIR", "WHITEBOARDS_DIR", "CAVE_DWELLER"].includes(key) || typeof value !== "string")
    throw new Error("Configuração inválida.");
  value = value.trim();
  if (key !== "CAVE_DWELLER") {
    value = inside(value);
    if (value === browseRoot()) throw new Error("Escolha uma subpasta, não a pasta raiz.");
  }
  const q = value.includes("'") ? '"' : "'";
  if (value.length > 500 || /[\r\n]/.test(value) || (q === '"' && /["$\\]/.test(value)))
    throw new Error("Valor com caracteres não suportados.");
  const line = `${key}=${q}${value}${q}`;
  let text = "";
  try {
    text = readFileSync(envFile(), "utf8");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  const re = new RegExp(`^${key}=.*$`, "m");
  text = re.test(text) ? text.replace(re, () => line) : `${text}${text && !text.endsWith("\n") ? "\n" : ""}${line}\n`;
  writeFileSync(envFile(), text);
  return value;
}

export async function api(req, res, next, onSave) {
  const url = new URL(req.url, "http://x");
  if (!url.pathname.startsWith("/api/")) return next?.();
  const send = (status, body) => {
    res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify(body));
  };
  const host = (req.headers.host ?? "").replace(/:\d+$/, "").replace(/^\[|\]$/g, "");
  if (host !== "localhost" && !isIP(host)) return send(403, { error: "Host não permitido." });
  try {
    if (req.method === "GET" && url.pathname === "/api/dirs") return send(200, listDirs(url.searchParams.get("path")));
    if (req.method === "POST" && url.pathname === "/api/settings") {
      if (!req.headers["content-type"]?.startsWith("application/json")) return send(415, { error: "Envie JSON." });
      let body = "";
      for await (const chunk of req) if ((body += chunk).length > 4096) return send(413, { error: "Grande demais." });
      const { key, value } = JSON.parse(body);
      send(200, { value: save(key, value) });
      return onSave?.(key);
    }
    send(404, { error: "Não encontrado." });
  } catch (e) {
    send(400, { error: e.code === "ENOENT" ? "Pasta não encontrada." : e.message });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv[2] === "dirs") {
    const { root, gym, boards } = contentDirs();
    console.log([root, gym, boards].filter((d) => d && existsSync(d)).join("\n"));
  } else createServer(api).listen(4322, "127.0.0.1");
}
