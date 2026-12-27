// Words and buttons, laid over the picture.
import { CAPTIONS, SPREAD } from '../timeline.js';
const YEAR = { id: 'year', to: 2.9 };
const $ = (id) => document.getElementById(id);
const put = (el, lines) => el.replaceChildren(...lines.map((l) => Object.assign(document.createElement('span'), { textContent: l })));   // text only: some of it comes from the link

export class UI {
  constructor(words, on) {
    Object.assign(this, { words, on, shown: null, dodges: 0 });
    put($('coverText'), words.cover); $('askTitle').textContent = words.ask; $('yes').textContent = words.yes; $('no').textContent = words.no; put($('endText'), words.end); $('endSign').textContent = words.sign;
    document.title = words.cover.join(' '); $('open').disabled = true; $('open').textContent = words.loading; $('again').textContent = words.again;
    $('gate').onclick = () => $('open').click();                            // the card itself is part of the picture: world/card.js
    $('open').onclick = () => { const c = $('cover').classList; if (c.contains('gone') || c.contains('opening')) return; c.add('opening'); $('sound').hidden = false; setTimeout(() => this.skipCover(), SPREAD * 1000 + 1250); on.open(); };
    $('yes').onclick = () => on.yes(); $('again').onclick = () => on.again();
    $('sound').onclick = () => { const b = $('sound'), was = b.getAttribute('aria-pressed') === 'true'; b.setAttribute('aria-pressed', !was); b.setAttribute('aria-label', was ? '소리 켜기' : '소리 끄기'); on.mute(was); };
    const no = $('no');
    no.addEventListener('pointerdown', (e) => { e.preventDefault(); this.dodge(e.clientX, e.clientY); });
    no.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.dodge(-999, -999); } });
    no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && this.dodges) this.dodge(e.clientX, e.clientY); });
  }
  ready() { const b = $('open'); b.disabled = false; b.textContent = this.words.open; }
  skipCover() { $('cover').classList.add('gone'); setTimeout(() => ($('cover').hidden = true), 500); $('sound').hidden = false; }

  // "no" slips away from the finger, and after a few tries gives up altogether
  dodge(px, py) {
    const no = $('no'); if (no.classList.contains('gone') || performance.now() - (this.last ?? -999) < 170) return;
    this.last = performance.now();
    const W = innerWidth, H = innerHeight, b = no.getBoundingClientRect(), first = !this.dodges++;
    if (first) { this.size = [b.width, b.height]; no.style.setProperty('--w', b.width + 'px'); no.style.setProperty('--x', b.left + 'px'); no.style.setProperty('--y', b.top + 'px'); no.style.setProperty('--r', '0deg'); no.classList.add('run'); no.getBoundingClientRect(); }
    const last = this.dodges >= 6; this.on.dodge(this.dodges, last);
    if (last) { no.classList.add('gone'); setTimeout(() => { no.hidden = true; $('ask').classList.add('solo'); }, 480); return; }
    const [w, h] = this.size, yes = $('yes').getBoundingClientRect(), title = $('askTitle').getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    let best = null, score = -1;
    for (let i = 0; i < 40; i++) {
      const x = 10 + Math.random() * (W - w - 20), y = title.bottom + 14 + Math.random() * Math.max(1, H - h - title.bottom - 34);
      if (x < yes.right + 8 && x + w > yes.left - 8 && y < yes.bottom + 8 && y + h > yes.top - 8) continue;
      const mx = x + w / 2, my = y + h / 2, s = Math.min(Math.hypot(mx - px, my - py), Math.hypot(mx - cx, my - cy)); if (s > score) { score = s; best = [x, y]; }
      if (s > Math.min(W, H) * 0.5) break;
    }
    if (best) { no.style.setProperty('--x', best[0] + 'px'); no.style.setProperty('--y', best[1] + 'px'); no.style.setProperty('--r', (Math.random() * 24 - 12).toFixed(1) + 'deg'); }
  }

  phase(p) { this.on.phase?.(p); $('ask').hidden = p !== 'ask'; $('end').hidden = p !== 'end'; if (p !== 'film') this.caption(p === 'dance' ? { id: 'dance', day: true, big: true } : null); $('recap').hidden = p !== 'year'; }
  reset() { this.dodges = 0; const no = $('no'); no.className = ''; no.removeAttribute('style'); no.hidden = false; $('ask').classList.remove('solo'); this.phase('film'); }

  time(phase, t, pt = 0) {
    if (phase !== 'film' && phase !== 'year') return;
    const c = phase === 'year' ? (pt > 0.35 && pt < 2.9 ? YEAR : null) : CAPTIONS.find((c) => t >= c.from && t < c.to) || null;
    if (c !== this.shown) this.caption(c);
    if (c && (phase === 'year' ? pt : t) > c.to - 0.3) $('caption').classList.replace('in', 'out');
  }
  caption(c) {
    this.shown = c; const el = $('caption'); if (!c) { el.className = ''; el.replaceChildren(); return; }
    put(el, this.words[c.id]); el.className = [c.big && 'big', c.day && 'day', c.hand && 'hand', c.id === 'dance' && 'dance'].filter(Boolean).join(' '); el.getBoundingClientRect(); el.classList.add('in');
  }

  // without 3D: the same words over a picture
  still() { const seq = CAPTIONS; let i = 0; const next = () => { if (i >= seq.length) return this.phase('ask'); this.caption(seq[i++]); setTimeout(next, 3200); }; next(); this.on.yes = () => { this.phase('dance'); setTimeout(() => this.phase('end'), 3200); }; }
}
