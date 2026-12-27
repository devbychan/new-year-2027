// Everything in one file that opens with a double click, without a server: npm run single
// Always uses the first link in links.local.md, if there is one, so the names show and a reload never keeps those of an older file. The result is not for the repository.
import { build } from 'vite';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
const TYPES = { glb: 'model/gltf-binary', m4a: 'audio/mp4', png: 'image/png', mp4: 'video/mp4', webm: 'video/webm' };
const data = (f) => `data:${TYPES[f.split('.').pop()]};base64,${readFileSync('public/' + f, 'base64')}`;
const inline = (s) => s.replace(/(models\/\w+\.glb|audio\/\w+\.m4a|awake\.(?:mp4|webm))/g, (f) => data(f)).replace(/\/poster\.png/g, () => data('poster.png'));
const made = await build({ configFile: false, logLevel: 'error', publicDir: false, build: { write: false, assetsInlineLimit: 1e9, cssCodeSplit: false, rollupOptions: { input: 'src/main.js', output: { format: 'iife' } } } });
const files = [made].flat().flatMap((r) => r.output), js = files.filter((f) => f.type === 'chunk').map((f) => f.code).join('\n'), css = files.filter((f) => f.fileName.endsWith('.css')).map((f) => f.source).join('\n');
const link = existsSync('links.local.md') ? readFileSync('links.local.md', 'utf8').match(/#(Wz[\w-]+)/)?.[1] : null;
const pics = link && existsSync('public/photos') ? Object.fromEntries(readdirSync('public/photos').map((f) => [`photos/${f}`, `data:application/octet-stream;base64,${readFileSync('public/photos/' + f, 'base64')}`])) : {};
const props = Object.fromEntries(readdirSync('public/models').filter((f) => f.startsWith('props-')).map((f) => [`models/${f}`, data(`models/${f}`)]));
const html = readFileSync('index.html', 'utf8').replace(/<meta property="og:.*\n/g, '').replace(/\.\/icon\.png/g, () => data('icon.png'))
  .replace(/<script type="module".*<\/script>/, () => `<style>${inline(css)}</style>\n<script>${link ? `history.replaceState(null, '', '#${link}');` : ''}window.__files=${JSON.stringify({ ...pics, ...(link ? props : {}) })};</script>\n<script>${inline(js).replace(/<\/script/gi, '<\\/script')}</script>`);
writeFileSync('미리보기.html', html); console.log(`미리보기.html ${(html.length / 1e6).toFixed(1)} MB`);
