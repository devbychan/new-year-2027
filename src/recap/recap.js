// The year in pictures, between the greeting and the wish. It has a clock of its own, pt, and the film waits meanwhile.
import { ease, clamp01 } from '../timeline.js';
import { YEAR } from '../world/looks.js';
import { SCENES } from '../world/scenes/index.js';
export const INTRO = 3, EACH = 2, STAR = 3, HEART = 6.4;
const PATIENCE = 9000;                                 // how long to wait for a slow picture before going on without it
// the heart: rows of pictures, 32 of them, and at the tip one place left for next year
const ROWS = [[-2.3, -1.3, 1.3, 2.3], 7, 7, 6, 5, 3, 1].map((r) => (Array.isArray(r) ? r : Array.from({ length: r }, (_, i) => i - (r - 1) / 2)));
// its left half, drawn closely round those rows (1 = a picture); with a round brush of EDGE it holds every corner of them
const HALF = [[0, 1.02], [-0.8, 0], [-1.35, -0.26], [-1.95, -0.3], [-2.5, -0.2], [-2.95, 0.06], [-3.32, 0.5], [-3.52, 1.05], [-3.58, 1.9], [-3.5, 3], [-3.08, 4], [-2.5, 5], [-1.5, 6], [0, 7.2]], EDGE = 0.32, WIDE = 7.9, TALL = 8.2, TOP = 0.65;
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
    // what the two of them do below, and in what light
    this.poses = [{ at: -9, t0: -14.8, pose: 'wave' }, { at: 2.3, pose: 'lookup', blend: 0.6 }]; this.looks = [];
    for (const p of this.items) {
      const s = SCENES[p.map], pair = s?.pair ?? {}; this.poses.push({ at: p.from + (pair.at ?? 0.05), t0: p.from, him: pair.him ?? pair.both ?? (p.star ? 'cheer' : 'lookup'), her: pair.her ?? pair.both ?? (p.star ? 'cheer' : 'lookup'), blend: pair.blend ?? 0.32 });
      const look = s?.light ?? YEAR[p.season], from = p.i ? p.from - 0.12 : p.from - 1.9; if (look !== this.looks.at(-1)?.look) this.looks.push({ at: from, look, time: p.i ? 0.55 : 1.1 });
    }
    { const last = YEAR.at(-1); if (this.looks.at(-1)?.look !== last) this.looks.push({ at: this.heart, look: last, time: 0.8 }); }
    this.poses.push({ at: this.heart + 0.3, pose: 'heart', blend: 0.6 }, { at: this.end - 0.8, t0: this.end - 15.2, pose: 'wave', blend: 0.6 });
  }
  start() { this.on = true; this.held = false; this.wait = null; this.now = -2; this.cards = []; this.stack.replaceChildren(); this.sky.replaceChildren(); this.sky.className = 'heart'; this.month.textContent = ''; this.box.className = ''; this.box.hidden = false; this.photos.load(); }
  stop() { this.hold(false); this.on = false; this.box.hidden = true; this.stack.replaceChildren(); this.sky.replaceChildren(); this.cards = []; this.now = -2; }

  hold(on) {
    if (this.held === on) return;
    this.held = on;
    if (on) {
      this.paused = this.box.getAnimations?.({ subtree: true }).filter((a) => a.playState === 'running') ?? [];
      for (const animation of this.paused) animation.pause();
    } else {
      for (const animation of this.paused) if (animation.playState === 'paused') animation.play();
      this.paused = [];
    }
  }

  // -1 before the first picture, their number once all are shown
  at(pt) { if (pt < INTRO) return -1; if (pt >= this.heart) return this.items.length; let i = 0; while (this.items[i].to <= pt) i++; return i; }

  // moves the clock; a picture still on its way holds it for a while, one that is lost is passed over
  step(pt, dt) {
    if (this.held) return pt;
    let next = this.wait ? Math.max(pt, this.wait.from) : pt + dt, i = this.at(next);
    while (i !== this.now && i >= 0 && i < this.items.length) {
      const item = this.items[i], s = item.p.state;
      if (s === 'ready') break;
      if (this.wait !== item) { this.wait = item; this.since = performance.now(); }
      if (s !== 'lost' && performance.now() - this.since < PATIENCE) return pt;
      next = item.to; i++;
    }
    this.wait = null; return next;
  }
  skip(pt) {
    const i = this.at(pt);
    if (i === this.items.length) return Math.max(pt, this.end - 1.5);
    return this.step(pt, (i < 0 ? INTRO : this.items[i].to) - pt);
  }

  draw(pt) {
    const i = this.at(pt), n = this.items.length;
    if (i !== this.now) {
      // A direct seek can land here before the picture arrives, even with &hold.
      if (i >= 0 && i < n) {
        if (this.items[i].p.state !== 'ready') return;
        this.show(i);
      } else if (i === n) this.gather();
      this.now = i;
    }
    this.bar.style.transform = `scaleX(${clamp01((pt - INTRO) / (this.heart - INTRO)).toFixed(4)})`;
    this.box.classList.toggle('late', i === n); this.hint.classList.toggle('on', pt > 1.2 && pt < INTRO + 1.4);
    if (i === n) {
      const a = pt - this.heart, on = (name, from) => { const was = this.sky.classList.contains(name), now = a > from; if (now !== was) this.sky.classList.toggle(name, now); return now && !was; };
      this.fill(); on('in', 0.05); if (on('star', 2)) this.sound.sparkle(0.06); if (on('beat', 2.35)) this.sound.heartbeat?.(); on('go', HEART - 1.5);
    }
  }

  // the picture is sharp from its first frame on: the next one is always unpacked beforehand
  picture(i) {
    if (this.next?.i === i) return this.next; const p = this.items[i]?.p; if (p?.state !== 'ready') return null;
    const im = Object.assign(new Image(), { decoding: 'sync', src: p.url, i }); im.decode().catch(() => {}); return im;
  }
  show(i) {
    const p = this.items[i];
    const tilt = [-1.6, 1.4, -0.7, 2, -2.1, 0.8][i % 6], land = p.w > p.h, card = el('figure', 'card' + (land ? ' land' : '')), im = this.picture(i); el('div', 'pic', card).append(im); this.next = this.picture(i + 1);
    im.alt = p.words; im.style.aspectRatio = `${p.w} / ${p.h}`;
    const say = el('figcaption', '', card), big = el('b', '', say); big.textContent = p.words; el('span', '', say).textContent = p.place;
    big.style.setProperty('--n', Math.max(10.6, wide(p.words) + 0.5).toFixed(2)); card.style.setProperty('--r', tilt + 'deg');
    const c = { i, card };
    this.cards.forEach((o, k, a) => { const d = a.length - k; o.card.classList.add('under'); o.card.style.setProperty('--r', (d % 2 ? -4.2 : 5) + (o.i % 3) + 'deg'); });
    this.stack.append(card); this.cards.push(c); while (this.cards.length > 3) this.cards.shift().card.remove();
    card.getBoundingClientRect(); card.classList.add('in');
    if (this.month.textContent !== p.month + '월') { this.month.textContent = p.month + '월'; this.month.classList.remove('new'); this.month.getBoundingClientRect(); this.month.classList.add('new'); }
    p.star ? this.sound.sparkle(0.03) : this.sound.flip();
  }
  gather() {
    for (const c of this.cards) c.card.classList.add('off'); const box = this.sky; box.replaceChildren(); box.className = 'heart';
    // the heart itself, in big pixels, behind the pictures: it is there from the start, so the shape is plain at once
    const W = 100, u = W / WIDE, H = Math.round(TALL * u), k = Object.assign(el('canvas', 'back', box), { width: W, height: H }), g = k.getContext('2d'), hex = (c) => [1, 3, 5].map((q) => parseInt(c.slice(q, q + 2), 16)), [rim, dark, mid, lit] = ['#fffdf6', '#b8304a', '#e84c64', '#ff8c98'].map(hex);
    g.lineJoin = 'round'; g.lineWidth = 2 * EDGE * u; for (const side of [1, -1]) { g.beginPath(); for (const [x, y] of HALF) g.lineTo(W / 2 + side * x * u, (y + TOP) * u); g.closePath(); g.fill(); g.stroke(); }
    const d = g.getImageData(0, 0, W, H), solid = Array.from({ length: W * H }, (_, i) => d.data[i * 4 + 3] > 127), inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && solid[y * W + x]; d.data.fill(0);
    const deep = (x, y, r) => inside(x - r, y) && inside(x + r, y) && inside(x, y - r) && inside(x, y + r);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(x, y)) d.data.set([...(!deep(x, y, 2) ? rim : !inside(x + 6, y + 6) ? dark : !inside(x - 5, y - 5) ? lit : mid), 255], (y * W + x) * 4);
    g.putImageData(d, 0, 0);
    const front = el('div', 'tiles', box); let n = 0; const all = this.items.length;
    ROWS.forEach((row, y) => row.forEach((x) => { const next = n >= all || (y === ROWS.length - 1); const e = el('div', next ? 'next' : 'tile', front); e.style.setProperty('--x', x); e.style.setProperty('--y', y); e.style.setProperty('--d', `${(n * 0.03).toFixed(2)}s`); e.style.setProperty('--r', `${[-3, 2, -1.5, 3, 0, -2, 1.5][n % 7]}deg`); if (!next) e.p = this.items[n++].p; }));
    this.fill(); box.getBoundingClientRect(); this.sound.bell(784, 0.1);
  }
  // a picture that comes late still finds its place
  fill() { for (const e of this.sky.querySelectorAll('.tile:empty')) if (e.p.small) e.append(e.p.small); }

  // the picture on show for the yard below, how long it has been there and how long it stays
  showing(pt) { const i = this.at(pt), p = this.items[i]; return p ? [p, pt - p.from, p.to - pt] : [null, 0, 0]; }

  // how much of each season there is: winter, spring, summer, autumn, last winter; the light; and how far we have come from the film's night
  season(pt) {
    const w = [0, 0, 0, 0, 0]; let s = null, k = 1; for (const q of this.seasons) if (pt >= q.at) { k = ease((pt - q.at) / (q.season && s ? 0.65 : 1.1)); [s, q.was] = [q, s]; }
    const into = pt < this.heart ? ease((pt - 0.6) / 1.7) : 1 - ease((pt - this.end + 1.6) / 1.5); if (!s) return { w, from: YEAR[0], to: YEAR[0], k: 1, into };
    w[s.season] += k; if (s.was) w[s.was.season] += 1 - k; let j = 0; while (j + 1 < this.looks.length && pt >= this.looks[j + 1].at) j++; const l = this.looks[j];
    return { w, from: (this.looks[j - 1] ?? l).look, to: l.look, k: j ? ease((pt - l.at) / l.time) : 1, into };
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
