import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
// the title and description shown when the link is shared, taken from text.json
const shared = {
  name: 'shared-text',
  transformIndexHtml(html, { path }) {
    if (path !== '/index.html') return html;
    const T = JSON.parse(readFileSync(at('src/content/text.json'), 'utf8'))['링크를 보낼 때 미리보기'];
    const safe = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return html.replace(/(<title>)[^<]*/, (_, a) => a + safe(T['제목'])).replace(/(property="og:title" content=")[^"]*/, (_, a) => a + safe(T['제목']))
      .replace(/((?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + safe(T['설명']));
  },
};
export default defineConfig({
  plugins: [shared],
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 900, assetsInlineLimit: 0, rolldownOptions: { input: { main: at('index.html'), make: at('make/index.html') } } },
});
