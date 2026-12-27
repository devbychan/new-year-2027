// Buttons as small reliefs, made the way the card is: cells with a colour and a height, lit from the upper left,
// with a side below that sinks when pressed. Drawn to the exact size of each button, so nothing is stretched.
import { rng } from '../world/sky.js';
const PAD = 5, HEX = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255];
const DEPTH = 3;

class Relief {
  constructor(w, h) { this.w = w; this.h = h; this.W = w + PAD * 2; this.H = h + PAD * 2 + 10; this.c = new Array(this.W * this.H).fill(null); this.z = new Int16Array(this.W * this.H).fill(-9); }
  put(x, y, c, z, w = 1, h = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = Math.round(x) + i + PAD, Y = Math.round(y) + j + PAD; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) continue; const k = Y * this.W + X; if (z < this.z[k]) continue; this.c[k] = c; this.z[k] = z; } }
  each(f) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const q = f(x, y, Math.min(x, y, this.w - 1 - x, this.h - 1 - y)); if (q) this.put(x, y, q[0], q[1]); } }
  // drop: how far the face has sunk; deep: how much of the side is left to see
  draw(deep, drop) {
    const { W, H, c, z } = this, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d'), im = g.createImageData(W, H), at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -9 : z[y * W + x]);
    const dot = (x, y, col, k, a = 255) => { if (y >= H) return; const i = (y * W + x) * 4; for (let q = 0; q < 3; q++) im.data[i + q] = Math.max(0, Math.min(255, col[q] * k)); im.data[i + 3] = a; };
    for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) if (at(x, y) > -9 && at(x, y + 1) === -9) {
      for (let d = 1; d <= deep + 2; d++) if (d <= deep) dot(x, y + d + drop, HEX(c[y * W + x]), d === 1 ? 0.62 : d === deep ? 0.34 : 0.48); else if ((x + y + d) % 2 || d === deep + 1) dot(x, y + d + drop, [16, 18, 52], 1, 120);
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const h = at(x, y); if (h === -9) continue; let k = 1;
      for (let s = 1; s < 7; s++) if (at(x - s, y - s) > h + s) { k = 0.66; break; }
      if (at(x, y - 1) < h || at(x - 1, y) < h) k *= 1.2; else if (at(x, y + 1) < h || at(x + 1, y) < h) k *= 0.8;
      dot(x, y + drop, HEX(c[y * W + x]), k);
    }
    g.putImageData(im, 0, 0); return cv.toDataURL();
  }
}

// Hanji between two rollers with gold ends, edged in silk.
function scrollFace(r, tone, small) {
  const q = rng(3), silk = tone === 'red' ? [0xd2384c, 0xf0707c] : [0x2f6ab8, 0x74aae8], n = small ? 1 : 4;
  r.each((x, y) => { const v = Math.min(y, r.h - 1 - y); if (x < n || x > r.w - 1 - n) return null; const f = q(); return v < 1 ? [silk[0], 2] : v < 3 ? [(x + (v & 1) * 2) % 4 < 2 ? silk[1] : silk[0], 2] : v < 4 ? [0xffc94e, 3] : [f > 0.93 ? 0xe8cf9c : f < 0.05 ? 0xfffdf2 : 0xfbecc8, 2]; });
  if (small) return;
  for (const s of [0, 1]) { const X = (x, w) => (s ? r.w - x - w : x); for (let i = 0; i < 5; i++) r.put(X(i, 1), -1, [0x8a3c28, 0xb4583a, 0xd07a50, 0xa84e34, 0x6e2c20][s ? 4 - i : i], [4, 6, 7, 6, 4][i], 1, r.h + 2); for (const y of [-4, r.h + 1]) { r.put(X(0, 5), y, 0xffc94e, 8, 5, 3); r.put(X(1, 3), y + 1, 0xfff0b8, 9, 3, 1); } r.put(X(5, 1), 0, 0xd8bc88, 2, 1, r.h); }
  r.put(r.w - 12, 5, silk[0], 4, 4, 4); r.put(r.w - 11, 6, 0xffe0d0, 5, 2, 2);
}

// Set layout sizes before observing buttons. Painting may only change their backgrounds.
let cellSize;
function sizeScrolls() {
  const scale = Math.min(innerWidth * 0.01, innerHeight * 0.0062);
  cellSize = Math.max(2, Math.round(scale * 1.32) / 2);
  const style = document.getElementById('ui').style;
  style.setProperty('--lift', DEPTH * cellSize + 'px');
  style.setProperty('--sink', (DEPTH - 1) * cellSize + 'px');
}

function paint(button) {
  const { offsetWidth: width, offsetHeight: height } = button;
  if (!width || !height) return;
  const small = button.matches('#sound, #album button, .month');
  const tone = button.matches('#open, #yes, #leaf, .month') ? 'red' : 'blue';
  const cell = small ? 2 : cellSize;
  const w = Math.round(width / cell), h = Math.round(height / cell) - DEPTH;
  const r = new Relief(w, h);
  scrollFace(r, tone, small);
  const cw = width / w;
  button.style.setProperty('--pad', PAD * cw + 'px');
  button.style.setProperty('--pw', r.W * cw + 'px');
  button.style.setProperty('--ph', r.H * cw + 'px');
  button.style.setProperty('--up', 'url(' + r.draw(DEPTH, 0) + ')');
  button.style.setProperty('--down', 'url(' + r.draw(1, DEPTH - 1) + ')');
}

const observer = new ResizeObserver(entries => {
  for (const { target } of entries) paint(target);
});

export function dressButtons(container) {
  if (!cellSize) {
    sizeScrolls();
    window.addEventListener('resize', sizeScrolls);
  }
  for (const button of container.querySelectorAll('button, .month')) observer.observe(button, { box: 'border-box' });
}
