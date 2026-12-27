// Everything that is not in the world but on the picture: sky, moon, sun, clouds, stars, wishes, petals.
import * as THREE from 'three';
import { inv } from './looks.js';
import { T, span, clamp01, ease } from '../timeline.js';

export const FX = 1;      // layer drawn after the outlines, unlit
const NOEDGE = 2;         // layer without crease lines
export const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const fx = (o, z = 0) => { o.layers.set(FX); o.frustumCulled = false; o.position.z = z; return o; };

// square pixels at whole positions; size and colour per point, size 0 hides it
const DOT_VS = /* glsl */`attribute float size; attribute vec3 tint; varying vec3 vC; varying float vS;
void main(){ vC = tint; vS = size; vec3 p = position; float o = mod(size, 2.0) * 0.5; p.xy = floor(p.xy) + o;
  gl_Position = size < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = size; }`;
const DOT_FS = /* glsl */`varying vec3 vC; varying float vS; uniform float uPlus, uKind;
void main(){ if (uPlus > 1.5) { if (vS > 2.5 && length(floor(gl_PointCoord * vS) + 0.5 - vS * 0.5) > vS * 0.5) discard; } else if (uPlus > 0.5 && vS > 2.5) { vec2 q = abs(floor(gl_PointCoord * vS) - floor(vS * 0.5)); if (q.x > 0.5 && q.y > 0.5 && q.x + q.y > (vS > 3.5 ? 2.5 : 1.5)) discard; } gl_FragColor = vec4(vC, uKind); }`;
export class Dots extends THREE.Points {
  constructor(n, plus = false, kind = 0) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1));
    super(g, new THREE.ShaderMaterial({ vertexShader: DOT_VS, fragmentShader: DOT_FS, uniforms: { uPlus: { value: +plus }, uKind: { value: kind } } }));
    this.n = n; fx(this);
  }
  set(i, x, y, size, c, gain = 1) {
    const { position: p, tint, size: s } = this.geometry.attributes;
    p.array[i * 3] = x; p.array[i * 3 + 1] = y; s.array[i] = size;
    if (c) { tint.array[i * 3] = c.r * gain; tint.array[i * 3 + 1] = c.g * gain; tint.array[i * 3 + 2] = c.b * gain; }
  }
  touch() { for (const a of Object.values(this.geometry.attributes)) a.needsUpdate = true; }
}

// a cloud: round puffs, each lit from the upper left, stamped one over another into a small four-tone picture
function cloudTexture(seed, w, h) {
  const r = rng(seed), d = new Uint8Array(w * h * 4), back = [], front = [], floor0 = Math.round(h * 0.13);
  const row = (list, n, base, big, bow) => { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, R = h * big * (0.5 + 0.6 * Math.sin(Math.PI * k)) * (0.88 + r() * 0.24); list.push([w * (0.13 + 0.74 * k) + (r() - 0.5) * w * 0.04, h * base + h * bow * Math.sin(Math.PI * k), R]); } };
  row(back, 4, 0.34, 0.33, 0.14); row(front, 5, 0.2, 0.24, 0.06);
  for (let y = floor0; y < h; y++) for (let x = 0; x < w; x++) {
    let tone = -1;
    for (const [list, cap] of [[back, 3], [front, 2]]) for (const [cx, cy, R] of list) {
      const dx = (x + 0.5 - cx) / R, dy = (y + 0.5 - cy) / R, q = dx * dx + dy * dy; if (q >= 1) continue;
      const light = -0.4 * dx + 0.8 * dy + 0.35 * Math.sqrt(1 - q); tone = Math.min(cap, light > 0.7 ? 3 : light > 0.2 ? 2 : light > -0.3 ? 1 : 0);
    }
    if (tone > 0) { const low = (y - floor0) / h; if (low < 0.05) tone = 0; else if (low < 0.14) tone = Math.min(tone, 1); }
    const i = (y * w + x) * 4; d[i] = Math.max(0, tone) * 80; d[i + 3] = tone < 0 ? 0 : 255;
  }
  const t = new THREE.DataTexture(d, w, h); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
}

const line = (pts, n) => { // n points evenly along a polyline
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return Array.from({ length: n }, (_, k) => { const d = (L.at(-1) * k) / (n - 1); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return [0, 1].map((q) => pts[i - 1][q] + (pts[i][q] - pts[i - 1][q]) * f); });
};
const arc = (cx, cy, r, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const N = 40;
const DIGITS = [
  line([...arc(0, 28, 26, 155, -80), ...arc(0, -26, 31, 80, -155)], N),
  line([...arc(0, 28, 28, 165, -25), [-30, -56], [32, -56]], N),
  [...line([[-18, 36], [2, 56], [2, -56]], 28), ...line([[-22, -56], [26, -56]], 12)],
];

export class Sky {
  constructor(view) {
    this.view = view;
    const { sky, front } = view;
    // the sky is a stack of even bands with a narrow woven seam between each two, and rings of light round the moon and the sun
    this.grad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, glow: { value: 0 }, glowC: { value: inv('#ffb38a') },
        size: { value: new THREE.Vector2() }, moon: { value: new THREE.Vector4() }, sun: { value: new THREE.Vector4() }, moonC: { value: inv('#a9c4f4') }, sunC: { value: inv('#fff1c9') } }, depthWrite: true,
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 a, b, c, glowC, moonC, sunC; uniform float glow; uniform vec2 size; uniform vec4 moon, sun; varying vec2 v;
        float weave(vec2 p){ int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0)); float m[16] = float[16](0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.); return (m[x + y * 4] + 0.5) / 16.0 - 0.5; }
        float ring(vec4 o, vec2 p, float th){ float d = length(p - o.xy) / max(o.z, 1.0) - 1.0; return o.w * max(0.0, 3.0 - floor(d * 3.6 + th * 0.5)) / 3.0; }
        void main(){ vec2 p = (v - 0.5) * size; float th = weave(gl_FragCoord.xy), y = (floor(v.y * 13.0 + th * 0.42) + 0.5) / 13.0;
          vec3 q = y < 0.5 ? mix(c, b, smoothstep(0.08, 0.5, y)) : mix(b, a, smoothstep(0.5, 0.95, y));
          q = mix(q, glowC, glow * smoothstep(0.42, 0.0, abs(y - 0.36)));
          q = mix(q, moonC, 0.34 * ring(moon, p, th)); q = mix(q, sunC, 0.42 * ring(sun, p, th)); gl_FragColor = vec4(q, 0.0); }` }));
    this.grad.layers.set(NOEDGE); this.grad.frustumCulled = false; sky.add(this.grad);

    const flat = (c, g) => new THREE.MeshBasicMaterial({ color: inv(c).multiplyScalar(g), blending: THREE.NoBlending, opacity: 0 });   // opacity 0 marks it as flat colour, see pixel.js
    const disc = (r, c, g, z) => fx(new THREE.Mesh(new THREE.CircleGeometry(r, 64), flat(c, g)), z);
    this.moon = new THREE.Group(); this.moon.add(disc(27, '#ffe39a', 1, 1)); { const lit = disc(25.4, '#fff3cf', 1, 1.1); lit.position.set(-1.3, 1.3, 1.1); this.moon.add(lit); }
    for (const [x, y, r] of [[-9, 6, 5], [8, -8, 6.5], [10, 9, 3.2], [-6, -13, 3], [-1, 16, 2]]) { const m = disc(r, '#ffe0a0', 1, 1.2), e = disc(r * 0.8, '#ffe9b8', 1, 1.3); m.position.x = x; m.position.y = y; e.position.x = x + r * 0.16; e.position.y = y - r * 0.16; this.moon.add(m, e); }
    this.sun = new THREE.Group(); this.sun.add(disc(44, '#ffd78c', 1, 1), disc(40, '#ffe7a8', 1, 1.1), disc(33, '#fff6d8', 1, 1.2));
    sky.add(this.moon, this.sun);

    const r = rng(7);
    this.stars = Array.from({ length: 90 }, () => ({ x: r() * 2 - 1, y: -0.35 + r() * 1.35, big: r() < 0.18, ph: r() * 9, sp: 0.5 + r() }));
    this.starDots = new Dots(90, true); sky.add(this.starDots); this.starDots.position.z = 0.6;
    this.wishes = new Dots(N, true, 0.3); front.add(this.wishes); this.wishes.position.z = 6;
    this.wishStart = Array.from({ length: N }, () => [(r() * 2 - 1) * 0.8, 0.3 + r() * 0.6]);
    this.white = inv('#ffffff'); this.pale = inv('#a8c4f0'); this.gold = inv('#ffe7a3'); this.deep = inv('#ffd98a');

    this.tones = { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() } };
    this.k = 0; const SHAPES = [[3, 92, 38], [11, 70, 32], [23, 120, 46], [31, 52, 25]];
    const cloud = (k, x, y, z, speed, depth, parent, scale = 1) => {
      const m = fx(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { map: { value: null }, ...this.tones },
        vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D map; uniform vec3 c0, c1, c2, c3; varying vec2 v; void main(){ vec4 t = texture2D(map, v); if (t.a < 0.5) discard; gl_FragColor = vec4(t.r > 0.8 ? c3 : t.r > 0.5 ? c2 : t.r > 0.2 ? c1 : c0, 0.0); }' })), z);
      m.userData = { x, y, speed, depth, w: 1, shape: SHAPES[k], scale }; parent.add(m); return m;
    };
    this.clouds = [
      cloud(1, -0.8, 0.12, 2, 1.2, 0.25, sky), cloud(3, 0.75, 0.32, 2, 0.8, 0.2, sky), cloud(3, 0.1, -0.02, 2, 0.7, 0.2, sky),
      cloud(0, -0.55, -0.66, 3, 2.0, 0.5, sky), cloud(1, 0.62, -0.6, 3, 1.6, 0.5, sky), cloud(2, 0.15, -0.76, 4, 2.4, 0.6, sky), cloud(2, -0.95, -0.82, 5, 2.8, 0.7, sky), cloud(0, 0.95, -0.84, 5, 3.2, 0.7, sky),
      cloud(2, -0.35, -0.95, 6, 3.6, 0.8, sky), cloud(2, 0.55, -0.98, 6, 4, 0.8, sky),
    ];
    // clouds the camera flies through on its way in
    this.near = [cloud(2, -3.4, -0.75, 2, 0, 1.5, front, 1.5), cloud(0, 4.2, -0.5, 3, 0, 1.7, front, 1.5), cloud(1, -3.0, 0.1, 1, 0, 1.4, front, 1.5), cloud(2, 3.4, -1.75, 4, 0, 1.8, front, 1.5), cloud(0, -1.6, -2.1, 4, 0, 1.9, front, 1.5)];

    this.petals = Array.from({ length: 90 }, (_, i) => ({ x: r() * 2.4 - 1.2, y: r() * 2, v: 26 + r() * 22, sway: 6 + r() * 10, ph: r() * 9, from: i < 34 ? T.turn + r() * 2 : Infinity, ox: 0, oy: 0, burst: false }));
    this.petalDots = new Dots(90); front.add(this.petalDots); this.petalDots.position.z = 8;
    this.pinks = ['#ffc2d4', '#ff9ab8', '#ffffff'].map(inv);
    this.next = 34;

    // a pair of magpies, the bird of good news
    const bird = (up) => { const w = 14, h = 9, d = new Uint8Array(w * h * 4), rows = up ? ['....k.........', '....kk........', '....kkw.......', '.....kkw......', 'ttt..kkkk.....', '..tttkwwkkk...', '......wwwkkyy.', '..............', '..............'] : ['..............', '..............', '..............', '..............', 'ttt..kkkk.....', '..tttkkwkkk...', '.....kkwwkkyy.', '....kkw.......', '....kk........'];
      const col = { k: [38, 24, 40], w: [255, 255, 255], t: [48, 70, 120], y: [60, 50, 60] }; rows.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) { const i = ((h - 1 - y) * w + x) * 4; d.set([...col[ch], 255], i); } }));
      const t = new THREE.DataTexture(d, w, h); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
    this.birdFrames = [bird(true), bird(false)];
    this.birds = [0, 1].map((i) => { const m = fx(new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ map: this.birdFrames[0], alphaTest: 0.5 })), 7 + i); front.add(m); return m; });
  }

  // things drawn on the picture keep their share of it when the art pixels get finer: k is how much finer than the 330 they were drawn for
  fit(k) {
    if (k === this.k) return; this.k = k; const made = {};
    for (const m of [...this.clouds, ...this.near]) { const { shape: [seed, w, h], scale } = m.userData, W = Math.round(w * scale * k), H = Math.round(h * scale * k), key = seed + ':' + W; m.material.uniforms.map.value?.dispose?.(); m.material.uniforms.map.value = made[key] ??= cloudTexture(seed, W, H); m.scale.set(W, H, 1); m.userData.w = W; m.userData.h = H; }
    this.moon.scale.set(k, k, 1); const s = Math.max(1, Math.round(k)); for (const b of this.birds) b.scale.set(s, s, 1); this.s = s;
  }

  petalBurst(px, py, now) {
    for (let i = 0; i < 14; i++) { const p = this.petals[this.next]; this.next = this.next + 1 >= 90 ? 34 : this.next + 1; Object.assign(p, { burst: true, from: now, ox: px, oy: py, ph: Math.random() * 6.28, v: 18 + Math.random() * 40 }); }
  }

  // t: film time; now: scene clock; look: the light; hands: where the wishes leave from
  update(t, now, look, zoom, hands, calm) {
    const { W, H, k: K } = this.view, hw = W / 2, hh = H / 2, U = this.grad.material.uniforms; this.fit(K);
    this.grad.scale.set(W * 1.2, H * 1.2, 1);
    U.a.value.copy(look.sky[0]); U.b.value.copy(look.sky[1]); U.c.value.copy(look.sky[2]);
    U.glow.value = 0.85 * span(t, 37.2, 39.4) * (1 - span(t, 40, 43));
    for (let i = 0; i < 3; i++) this.tones['c' + i].value.copy(look.cloud[i]); this.tones.c3.value.copy(look.cloud[2]).lerp(this.white, 0.22);

    const aside = span(t, 12.4, 18.5), sink = span(t, 26, 36);
    const left = H > W && H < W * 1.85;                                                               // on a short phone the right corner is taken by the sound button, the middle by the words
    this.moon.position.set(Math.round((left ? -0.8 - 0.04 * aside : 0.52 + 0.32 * aside) * hw), Math.round((0.8 - 0.52 * aside - 0.5 * sink) * hh), 0);
    this.moon.visible = t < 37 && look.stars > 0.45;
    const rise = clamp01((t - T.sun) / 8), up = 1 - (1 - rise) ** 2;
    this.sun.visible = t > T.sun - 0.2;
    const wide = W > H, sk = K * (wide ? 0.76 : 1), low = span(t, T.ask - 1.3, T.ask + 0.6); this.sun.scale.set(sk, sk, 1);                                    // out of the way of the big letters, behind the roof
    this.sun.position.set(Math.round((-0.46 - 0.04 * up - 0.24 * low) * hw), Math.round((-0.3 + (wide ? 0.92 : 1.1) * up - (wide ? 0.2 : 0.46) * low) * hh), 0);
    U.size.value.set(W * 1.2, H * 1.2); U.moon.value.set(this.moon.position.x, this.moon.position.y, 27 * K, this.moon.visible ? look.stars : 0); U.sun.value.set(this.sun.position.x, this.sun.position.y, 44 * sk, this.sun.visible ? 1 : 0);

    this.stars.forEach((s, i) => { const f = Math.sin(now * s.sp + s.ph), on = look.stars > 0.1 + 0.6 * ((i * 0.618) % 1) && (f > -0.86 || calm); this.starDots.set(i, s.x * hw, s.y * hh, on ? (s.big ? (f > 0.35 ? 3 : 2) : 1) : 0, s.big ? this.white : this.pale, 1); });   // toward morning they go out one by one
    this.starDots.touch();

    // Let the last digit settle into one point, then leave a beat before launch.
    const cx = 0, cy = (W > H ? 0.64 : 0.5) * hh, D = K * (W > H ? 0.66 : 1.08), step = 1.35;
    const collapse = span(t, T.launch - 0.6, T.launch - 0.35);
    for (let i = 0; i < N; i++) {
      const born = T.wish + i * 0.06, a = (t - born) / 2.3, home = [this.wishStart[i][0] * hw, this.wishStart[i][1] * hh];
      if (a <= 0 || t >= T.launch - 0.2) { this.wishes.set(i, 0, 0, 0); continue; }
      const h = hands[i % 2], k = ease(a);
      let x = h[0] + (home[0] - h[0]) * k * k + Math.sin(a * 5 + i) * 7 * K * (1 - clamp01(a)), y = h[1] + (home[1] - h[1]) * k, size = a < 0.5 ? 2 : 3;
      let from = [home[0], home[1]];
      for (let d = 0; d < 3; d++) {
        const q = ease((t - (T.count + d * step) - (i % 5) * 0.03) / 0.55); if (q <= 0) break;
        const p = DIGITS[d][i], to = [cx + p[0] * D, cy + p[1] * D]; x = from[0] + (to[0] - from[0]) * q; y = from[1] + (to[1] - from[1]) * q; size = q > 0.6 ? 5 : 3; from = to;
      }
      if (collapse > 0) { x += (cx - x) * collapse; y += (cy - y) * collapse; size = 3; }
      this.wishes.set(i, Math.round(x), Math.round(y), size, i % 3 ? this.gold : this.white, 1.25);
    }
    this.wishes.touch();

    for (const m of [...this.clouds, ...this.near]) {
      const c = m.userData, k = zoom ** c.depth, span2 = 2 * hw + c.w * 2;
      let x = c.x * hw * k + (calm ? 0 : now * c.speed * K);
      if (c.depth < 1) x = ((((x + span2 / 2) % span2) + span2) % span2) - span2 / 2;
      const y = c.y * hh * (c.depth < 1 ? 1 : k);
      m.position.x = Math.round(x) + 0.5 * (c.w % 2); m.position.y = Math.round(y) + 0.5 * (c.h % 2);
      if (c.depth > 1) m.visible = zoom < 1 && Math.abs(y) < hh * 2.6;
    }

    this.petals.forEach((p, i) => {
      const a = (p.burst ? now : t) - p.from; let x = 0, y = 0, on = a > 0;
      if (!on) { this.petalDots.set(i, 0, 0, 0); return; }
      if (p.burst) { const e = 1 - Math.exp(-a * 2.4); x = p.ox + (Math.cos(p.ph) * p.v * e + Math.sin(a * 2 + p.ph) * 4) * K; y = p.oy + (Math.sin(p.ph) * p.v * e - a * a * 7 - a * 8) * K; on = a > 0 && a < 4; }
      else { const f = a * p.v * K + p.y * hh; y = hh - (f % (2 * hh + 20)) ; x = p.x * hw + Math.sin(a * 1.1 + p.ph) * p.sway * K - ((a * 6 * K) % (2.4 * hw)) * 0.3; on = on && f > p.y * hh && t > T.turn; if (f < p.y * hh + 2) on = false; }
      this.petalDots.set(i, x, y, on ? (i % 3 ? 2 : 3) + (K > 1.5 ? 1 : 0) : 0, this.pinks[i % 3]);
    });
    this.petalDots.touch();

    this.birds.forEach((m, i) => { const a = (t - 46.4 - i * 0.7) / 7; m.visible = a > 0 && a < 1; m.material.map = this.birdFrames[Math.floor(now * 7 + i) % 2];
      m.position.x = Math.round(-hw - 20 + a * (2 * hw + 60)); m.position.y = Math.round(hh * (0.9 - i * 0.07) + Math.sin(a * 9 + i) * 5) + 0.5; });
  }
}
