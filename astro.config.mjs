import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";

try {
  process.loadEnvFile();
} catch {}

export default defineConfig({
  outDir: process.env.OUT_DIR ?? "./dist",
  server: { host: true, port: 4321 },
  markdown: { shikiConfig: { theme: "gruvbox-dark-medium" } },
  integrations: [react(), mdx()],
  vite: { plugins: [tailwindcss()] },
});
