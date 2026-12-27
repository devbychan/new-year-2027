// The year in pictures, between the greeting and the wish. It has a clock of its own, pt, and the film waits meanwhile.
import { ease, clamp01 } from '../timeline.js';
export const INTRO = 3, EACH = 1.7, STAR = 2.8, HEART = 4.4;
const PATIENCE = 9000;                                 // how long to wait for a slow picture before going on without it
const STEPS = [[0, 12], [0.26, 20], [0.5, 36], [0.72, 72], [0.9, 0]];                      // a starred picture comes out of big pixels: from when, how many across
const ROWS = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..x*x..'];           // 32 pictures and one place left for next year
const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent?.append(e); return e; };
export const wide = (s) => [...s].reduce((n, c) => n + (/[가-힣]/.test(c) ? 0.92 : c === ' ' ? 0.28 : 0.5), 0);   // about how many letters wide a line is

export class Recap {
  constructor(photos, sound, words) {
    Object.assign(this, { photos, sound, on: false, held: false, now: -2, cards: [] });
    let t = INTRO; this.items = photos.list.map((p) => { const from = t; t += p.star ? STAR : EACH; return { ...p, p, from, to: t }; });
    this.heart = t; this.end = t + HEART;
    const box = (this.box = document.getElementById('recap'));
    this.bar = el('i', '', el('div', 'bar', box)); this.month = el('div', 'month', box); this.stack = el('div', 'stack', box); this.sky = el('div', 'heart', box);
    this.hint = Object.assign(el('p', 'hint', box), { textContent: words.yearHint });
    this.seasons = this.items.filter((p, i, a) => !i || p.season !== a[i - 1].season).map((p) => ({ at: p.from - (p.i ? 0.15 : 1.9), season: p.season }));
    // what the two of them do below
    this.poses = [{ at: -9, t0: -14.8, pose: 'wave' }, { at: 2.3, pose: 'lookup', blend: 0.6 }];
    for (const p of this.items) if (p.star) this.poses.push({ at: p.from + 0.7, pose: 'cheer', blend: 0.35 }, { at: p.to - 0.1, pose: 'lookup', blend: 0.5 });
    this.poses.push({ at: this.heart + 0.5, pose: 'heart', blend: 0.6 }, { at: this.end - 0.8, t0: this.end - 15.2, pose: 'wave', blend: 0.6 });
  }
  start() { this.on = true; this.held = false; this.now = -2; this.cards = []; this.stack.replaceChildren(); this.sky.replaceChildren(); this.sky.className = 'heart'; this.month.textContent = ''; this.box.className = ''; this.box.hidden = false; this.photos.load(); }
  stop() { this.on = false; this.box.hidden = true; this.stack.replaceChildren(); this.sky.replaceChildren(); this.cards = []; this.now = -2; }

  // -1 before the first picture, their number once all are shown
  at(pt) { if (pt < INTRO) return -1; if (pt >= this.heart) return this.items.length; let i = 0; while (this.items[i].to <= pt) i++; return i; }

  // moves the clock; a picture still on its way holds it for a while, one that is lost is passed over
  step(pt, dt) {
    if (this.held) return pt;
    let next = pt + dt, i = this.at(next);
    if (i !== this.now && i >= 0 && i < this.items.length) {
      const s = this.items[i].p.state;
      if (s !== 'ready') { this.since ??= performance.now(); if (s !== 'lost' && performance.now() - this.since < PATIENCE) return pt; next = this.items[i].to; }
    }
    this.since = null; return next;
  }
  skip(pt) { const i = this.at(pt); return i < 0 ? INTRO : i < this.items.length ? this.items[i].to : Math.max(pt, this.end - 1.5); }

  draw(pt) {
    const i = this.at(pt), n = this.items.length;
    if (i !== this.now) {
      if (i >= 0 && i < n) this.show(i); else if (i === n) this.gather();
      this.now = i;
    }
    this.bar.style.transform = `scaleX(${clamp01((pt - INTRO) / (this.heart - INTRO)).toFixed(4)})`;
    this.box.classList.toggle('late', i === n); this.hint.classList.toggle('on', pt > INTRO + 0.4 && pt < INTRO + 5);
    const c = this.cards.at(-1);
    if (c?.pixels) { const a = pt - this.items[i]?.from, s = STEPS.findLast((s) => a >= s[0]) || STEPS[0]; if (!s[1] || i !== c.i) { c.pixels.remove(); c.pixels = null; } else if (s[1] !== c.across) this.coarse(c, s[1]); }
    if (i === n) { const a = pt - this.heart; this.sky.classList.toggle('in', a > 0.05); if (a > 1.7 && !this.starred) { this.starred = true; this.sky.classList.add('star'); this.sound.sparkle(0.06); } this.sky.classList.toggle('go', a > HEART - 1.5); } else this.starred = false;
  }

  show(i) {
    const p = this.items[i]; if (p.p.state !== 'ready') return;
    const tilt = [-1.6, 1.4, -0.7, 2, -2.1, 0.8][i % 6], land = p.w > p.h, card = el('figure', 'card' + (land ? ' land' : '')), im = el('img', '', el('div', 'pic', card));
    im.src = p.p.url; im.alt = p.words; im.style.aspectRatio = `${p.w} / ${p.h}`;
    const say = el('figcaption', '', card), big = el('b', '', say); big.textContent = p.words; el('span', '', say).textContent = p.place;
    big.style.setProperty('--n', Math.max(10.6, wide(p.words) + 0.5).toFixed(2)); card.style.setProperty('--r', tilt + 'deg');
    const c = { i, card }; if (p.star) { c.pixels = el('canvas', '', card.firstChild); c.im = im; }
    this.cards.forEach((o, k, a) => { const d = a.length - k; o.card.classList.add('under'); o.card.style.setProperty('--r', (d % 2 ? -4.2 : 5) + (o.i % 3) + 'deg'); });
    this.stack.append(card); this.cards.push(c); while (this.cards.length > 3) this.cards.shift().card.remove();
    card.getBoundingClientRect(); card.classList.add('in');
    if (this.month.textContent !== p.month + '월') { this.month.textContent = p.month + '월'; this.month.classList.remove('new'); this.month.getBoundingClientRect(); this.month.classList.add('new'); }
    p.star ? this.sound.sparkle(0.03) : this.sound.flip();
  }
  coarse(c, across) {
    c.across = across; const k = c.pixels, im = c.im; if (!im.complete || !im.naturalWidth) { c.across = 0; return; }
    k.width = across; k.height = Math.round((across * im.naturalHeight) / im.naturalWidth); const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, k.width, k.height);
  }
  gather() {
    for (const c of this.cards) c.card.classList.add('off'); this.sky.replaceChildren(); this.sky.className = 'heart'; let n = 0;
    ROWS.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; const e = el('div', ch === '*' ? 'next' : '', this.sky); e.style.gridArea = `${y + 1} / ${x + 1}`; e.style.setProperty('--x', 3 - x); e.style.setProperty('--y', 2.4 - y); e.style.setProperty('--d', `${n * 0.022}s`); if (ch === 'x') { const s = this.items[n++]?.p.small; if (s) e.append(s); } }));
    this.sky.getBoundingClientRect(); this.sound.bell(784, 0.1);
  }

  // the kangaroo comes with the picture from Australia: the first starred one in May
  visitor(pt) { const p = (this.guest ??= this.items.find((q) => q.month === 5 && q.star) || {}); if (!p.from) return 0; const away = ease((pt - p.to - 0.2) / 0.9); return away ? away - 1 : ease((pt - p.from + 0.3) / 1.0); }

  // how much of each season there is: winter, spring, summer, autumn, last winter; and how far we have come from the film's night
  season(pt) {
    const w = [0, 0, 0, 0, 0]; let s = null, k = 1; for (const q of this.seasons) if (pt >= q.at) { k = ease((pt - q.at) / 1.1); [s, q.was] = [q, s]; }
    const into = pt < this.heart ? ease((pt - 0.6) / 1.7) : 1 - ease((pt - this.end + 1.6) / 1.5); if (!s) return { w, from: 0, to: 0, k: 1, into };
    w[s.season] += k; if (s.was) w[s.was.season] += 1 - k; return { w, from: (s.was ?? s).season, to: s.season, k, into };
  }
}

// all of them again, to leaf through at leisure
export class Album {
  constructor(photos, words) {
    const box = (this.box = document.getElementById('album')), row = (this.row = el('div', 'row')), count = el('p', 'count'), n = photos.list.length; this.photos = photos;
    for (const p of photos.list) { const f = el('figure', p.w > p.h ? 'land' : '', row), im = el('img', '', f); im.alt = p.words; im.width = p.w; im.height = p.h; const say = el('figcaption', '', f); el('b', '', say).textContent = p.words; el('span', '', say).textContent = `${p.month}월 · ${p.place}`; }
    const by = (d) => row.scrollTo({ left: (this.i + d) * row.clientWidth, behavior: 'smooth' }), button = (cls, text, label, f) => { const b = Object.assign(el('button', cls, box), { type: 'button', textContent: text }); b.setAttribute('aria-label', label); b.onclick = f; return b; };
    box.replaceChildren(row, count); this.prev = button('prev', '‹', '이전 사진', () => by(-1)); this.nextB = button('next', '›', '다음 사진', () => by(1)); button('close', words.close, '사진첩 닫기', () => this.close());
    this.turn = () => { const i = (this.i = Math.max(0, Math.min(n - 1, Math.round(row.scrollLeft / Math.max(1, row.clientWidth))))); count.textContent = `${i + 1} / ${n}`; this.prev.disabled = !i; this.nextB.disabled = i === n - 1; for (let k = 0; k < n; k++) this.fill(k, Math.abs(k - i) < 4); };
    row.addEventListener('scroll', () => this.turn(), { passive: true }); addEventListener('resize', () => !box.hidden && row.scrollTo({ left: this.i * row.clientWidth }));
    box.addEventListener('keydown', (e) => { const f = { Escape: () => this.close(), ArrowRight: () => by(1), ArrowLeft: () => by(-1) }[e.key]; if (f) { e.preventDefault(); f(); } });
  }
  fill(k, on) { const im = this.row.children[k].firstChild, u = this.photos.list[k].url; if (on && u && !im.src) im.src = u; else if (!on && im.src) im.removeAttribute('src'); if (on && !u) setTimeout(() => !this.box.hidden && this.turn(), 600); }
  open(from) { this.photos.load(); this.from = from; this.box.hidden = false; this.i = 0; this.row.scrollLeft = 0; this.turn(); this.box.querySelector('.close').focus({ preventScroll: true }); }
  close() { this.box.hidden = true; for (let k = 0; k < this.row.children.length; k++) this.fill(k, false); this.from?.focus({ preventScroll: true }); }
}
