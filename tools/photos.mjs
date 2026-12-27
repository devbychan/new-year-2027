// The pictures of the year, made ready for a public page: npm run photos
// Reads docs/photos/captions.md and the originals next to it (neither is in the repository), and writes public/photos/*.bin,
// each one encrypted. The key goes only into the links in links.local.md, after the #, which browsers do not send to the server.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { webcrypto as wc } from 'node:crypto';
import { tmpdir } from 'node:os';
import { encode, decode } from '../src/personal.js';
const DIR = 'docs/photos', OUT = 'public/photos', KEY = `${DIR}/key.txt`;
const rows = readFileSync(`${DIR}/captions.md`, 'utf8').split('\n').filter((l) => /^\| *\d+ *\|/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const list = rows.map(([, date, place, words, star, file, , map]) => { if (!existsSync(`${DIR}/원본/${file}`)) throw new Error(`없는 파일: ${file}`); return { date, place, words, star: !!star, file, map: map?.match(/`([\w-]+)`/)?.[1] }; });
if (list.some((p, i) => i && p.date < list[i - 1].date)) throw new Error('날짜순이 아닙니다');
// winter, spring, summer, autumn, and the winter that ends the year
const season = (d) => { const [, m, day] = d.split('-').map(Number); return m < 3 ? 0 : m < 6 ? 1 : m < 9 ? 2 : m < 11 || (m === 11 && day < 20) ? 3 : 4; };

const tmp = mkdtempSync(`${tmpdir()}/photos-`), sizes = execFileSync('swift', ['tools/shrink.swift', '1020', '0.55', ...list.flatMap((p, i) => [`${DIR}/원본/${p.file}`, `${tmp}/${i}.jpg`])], { encoding: 'utf8' }).trim().split('\n').map((l) => l.split(' ').map(Number));
if (!existsSync(KEY)) writeFileSync(KEY, Buffer.from(wc.getRandomValues(new Uint8Array(16))).toString('base64url') + '\n');
const key = readFileSync(KEY, 'utf8').trim(), k = await wc.subtle.importKey('raw', Buffer.from(key, 'base64url'), 'AES-GCM', false, ['encrypt']);
const seal = async (d) => { const iv = wc.getRandomValues(new Uint8Array(12)); return Buffer.concat([iv, Buffer.from(await wc.subtle.encrypt({ name: 'AES-GCM', iv }, k, d))]); };
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
let total = 0; const put = async (name, d) => { const s = await seal(d); total += s.length; writeFileSync(`${OUT}/${name}.bin`, s); };
await put('index', Buffer.from(JSON.stringify(list.map((p, i) => ({ month: +p.date.split('-')[1], season: season(p.date), place: p.place, words: p.words, star: p.star, map: p.map, w: sizes[i][0], h: sizes[i][1] })))));
for (let i = 0; i < list.length; i++) await put(String(i + 1).padStart(2, '0'), readFileSync(`${tmp}/${i}.jpg`));
rmSync(tmp, { recursive: true });
if (existsSync('links.local.md')) writeFileSync('links.local.md', readFileSync('links.local.md', 'utf8').replace(/#(Wz[\w-]+)/g, (_, h) => '#' + encode({ ...decode(h), key })));
console.log(`사진 ${list.length}장, ${(total / 1e6).toFixed(1)} MB`);
