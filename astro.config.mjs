import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // OUT_DIR lets the prod container build into a temp dir and swap it atomically
  outDir: process.env.OUT_DIR ?? './dist',
  server: { host: true, port: 4321 },
  markdown: { shikiConfig: { theme: 'gruvbox-dark-medium' } },
  integrations: [react(), mdx()],
  vite: { plugins: [tailwindcss()] },
});
