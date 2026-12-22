import { utimesSync } from "node:fs";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";

import { api } from "./server/settings.mjs";

const settings = {
  name: "codecave-settings",
  configureServer(server) {
    server.middlewares.use((req, res, next) =>
      api(req, res, next, (key) => {
        if (key !== "CAVE_DWELLER") utimesSync(new URL(import.meta.url), new Date(), new Date());
      }),
    );
  },
};

export default defineConfig({
  outDir: process.env.OUT_DIR ?? "./dist",
  server: { host: true, port: 4321 },
  markdown: { shikiConfig: { theme: "gruvbox-dark-medium" } },
  integrations: [react(), mdx()],
  vite: { envDir: false, plugins: [tailwindcss(), settings] },
});
