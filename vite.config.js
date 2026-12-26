import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 900, assetsInlineLimit: 0, rolldownOptions: { input: { main: at('index.html'), make: at('make/index.html') } } },
});
