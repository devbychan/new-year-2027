// Spring: a goal at the football ground, cherry blossom, daffodils, a picnic at the feet of a woven giant, a walk by a lake, giant daisies, a boardwalk in the reeds.
import { both } from '../couple.js';
import { ease, clamp01 } from '../../timeline.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, GOAL = 0.72, SNAP = 1.15, TURN = 1.12;
// the earth of the yard, laid where the mat has been
const YARD = { kind: 'plain', at: [0, 1.95, 2.3, 1.45], colours: ['#c99a66', '#c6745b', '#daa666'], time: 0.2 };
const hands = (l, r) => ({ lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] });
const mixH = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const rnd = (i, n = 1) => { const v = S(i * 127.1 + n * 311.7) * 43758.55; return v - Math.floor(v); };

// ---- what the two do
// watching the ball come, then up in the air
const fans = (t, o, man) => {
  const go = ease((t - GOAL) / 0.16), low = man ? [0.16, 1.24, 0.42] : [0.52, 1.0, 0.34], h = t > GOAL ? Math.abs(S((t - GOAL) * 6.4)) : 0, w = S(t * 13) * 0.05 * go, tense = 1 - go;
  return { ...hands(mixH(low, [0.76 + w, 2.2, 0.2], go), mixH([-0.16, 1.24, 0.42], [-0.76 + w, 2.2, 0.2], go)), hop: h * 0.34 * go, bend: 0.16 * tense, lean: S(t * 9) * 0.04 * go, hx: 0.1 * tense - 0.12 * go, hy: -o * 0.1, hz: S(t * 7 + (man ? 0 : 1)) * 0.07 * go, eyes: go > 0.5 ? 'happy' : 'open', mouth: go > 0.5 ? 'open' : 'smile' };
};
// she shows us the blossom with both arms, he stands by and smiles
const blossom = {
  him: (t) => ({ ...hands([0.36, 0.86, 0.2], [-0.38, 0.84, 0.18]), px: 0.02, pz: 0.3, hx: -0.05 + S(t * 1.6) * 0.02, hz: 0.05 + S(t * 1.8) * 0.03, lean: 0.03 + S(t * 1.8) * 0.02, eyes: t > 0.9 ? 'happy' : 'open' }),
  her: (t) => { const up = ease((t - 0.3) / 0.35), w = S(t * 6.5) * 0.1 * up; return { ...hands(mixH([0.3, 1.0, 0.3], [0.82 + w, 2.28 - w, 0.12], up), mixH([-0.3, 1.0, 0.3], [-0.74 + w, 2.36 + w, 0.1], up)), px: 0.12, pz: -0.1, hop: up * Math.abs(S(t * 4.6)) * 0.07, lean: -0.1 * up + w * 0.3, hz: 0.14 * up + w * 0.3, hx: -0.1 * up, eyes: t > 0.45 ? 'happy' : 'open', mouth: 'open' }; },
};
const victory = {
  him: (t) => { const up = ease((t - 0.2) / 0.3), w = S(t * 6) * 0.02; return { ...hands(mixH([0.4, 0.9, 0.2], [0.36 + w, 1.62, 0.5], up), [-0.4, 0.84, 0.16]), px: 0.1, hz: -0.04 + w, lean: -0.03, hop: Math.abs(S(t * 5)) * 0.04 * up, eyes: 'open', mouth: 'smile' }; },
  her: (t) => { const by = ease((t - 0.25) / 0.4), w = S(t * 2.6) * 0.02; return { ...hands([0.3, 0.92, 0.3], [-0.24, 0.96, 0.36]), px: -0.2 * by, lean: 0.13 * by + w, hz: 0.24 * by + w, eyes: t > 0.8 ? 'happy' : 'open', mouth: t > 0.5 ? 'open' : 'smile' }; },
};
// on their bellies, heads toward us, propped on their elbows
const belly = (t, o, man) => {
  const w = S(t * 3.2 + (man ? 0 : 1.3)) * 0.03, out = man ? 0 : ease((t - 0.55) / 0.3);
  return { ...(man ? hands([0.12, 2.0, 0.42], [-0.12, 2.0, 0.42]) : hands(mixH([0.3, 1.95, 0.4], [0.78, 2.12, -0.16], out), [-0.26, 1.95, 0.42])), tipx: PI / 2 + 0.16, yaw: -o * 0.36, py: man ? 0.44 : 0.52, px: o * 0.58, pz: -0.35, bend: -0.72, hx: -0.98 + w * 0.5, hy: o * 0.24, hz: (man ? -0.08 : 0.1) + w, eyes: man ? 'open' : t > SNAP + 0.1 ? 'happy' : 'open', mouth: man ? 'smile' : 'open' };
};
// along the shore side by side, then round to us with two fingers up
const stroll = (t, o, man) => {
  const go = ease(t / (TURN + 0.1)), on = 1 - ease((t - TURN + 0.12) / 0.26), up = ease((t - TURN) / 0.24), st = S(t * 9.5 + (man ? 0 : 0.5));
  const swing = (s) => [s * 0.36, 0.86, 0.1 + s * st * 0.3 * on], v = man ? [0.4, 1.5, 0.5] : [-0.38, 1.78, 0.46], rest = man ? [-0.42, 0.84, 0.14] : [0.42, 0.84, 0.14];
  const l = man ? mixH(swing(1), v, up) : mixH(swing(1), rest, up), r = man ? mixH(swing(-1), rest, up) : mixH(swing(-1), v, up);
  return { ...hands(l, r), px: -1.55 * (1 - go) + (man ? 0.06 : -0.06), pz: 0.55 * (1 - go), yaw: 1.05 * on, hop: Math.abs(st) * 0.1 * on + up * Math.abs(S((t - TURN) * 6)) * 0.05, lean: st * 0.045 * on - o * 0.05 * up, hy: -0.45 * on, hz: -o * -0.1 * up + st * 0.02, eyes: man && up > 0.5 ? 'happy' : 'open', mouth: up > 0.3 ? 'open' : 'smile' };
};
// bent over the flowers
const peer = (t, o, man) => {
  const down = ease((t - 0.35) / 0.35), w = S(t * 2.8 + (man ? 0 : 1.2)) * 0.03;
  return { ...hands([0.27, 0.86, 0.42], [-0.27, 0.86, 0.42]), bend: (man ? 0.34 : 0.42) * down + w, hx: -0.36 * down - 0.2 * (1 - down) + w, hz: -o * 0.1 * down + w, pz: -0.2 * down, px: -o * 0.05, hop: t > 0.7 ? Math.abs(S((t - 0.7) * 4)) * 0.03 : 0, eyes: man && t > 1.0 ? 'happy' : 'open', mouth: man ? 'smile' : 'open' };
};
const point = {
  him: (t) => ({ ...hands([0.4, 0.86, 0.2], [-0.42, 0.9, 0.2]), px: -0.05, hz: 0.05 + S(t * 2.4) * 0.04, hop: Math.abs(S(t * 5)) * 0.035, py: 0.07, eyes: 'happy', mouth: 'open' }),
  her: (t) => { const up = ease((t - 0.3) / 0.3), w = S(t * 8) * 0.035; return { ...hands(mixH([0.4, 0.9, 0.2], [0.92, 2.02 + w, 0.28], up), mixH([-0.4, 0.9, 0.2], [0.34, 1.66 + w, 0.7], up)), py: 0.07, yaw: 0.42 * up, hy: -0.32 * up, lean: -0.08 * up, hz: 0.1 * up, hop: up * Math.abs(S(t * 5)) * 0.05, eyes: 'open', mouth: 'open' }; },
};

// ---- tools
// a place to build in: x to the right, z toward the viewer
const yard = (k, to) => { const g = k.group(to); g.rotation.y = PI / 4; return g; };
// goes on the chest of one of them, not in a hand
const dress = (k, who, o) => { const p = k.couple[who === 'him' ? 'man' : 'woman']; p.torso.add(o); k.couple.own(o); return p; };
const fingers = (k, who, side, name = 'spring_v', tilt = [0, 0, 0]) => { const g = new k.THREE.Group(); k.part(name, g).scale.setScalar(1.2); return k.hold(who, side, g, tilt); };
// places in rows over the front of the island: [x, y, z, turn, size]
function rows(k, z0, z1, step, wide, keep = () => true) { const out = []; let n = 0; for (let z = z0; z <= z1; z += step * 0.8) for (let x = -wide(z); x <= wide(z); x += step) { n++; const X = x + (rnd(n) - 0.5) * step * 0.75, Z = z + (rnd(n, 2) - 0.5) * step * 0.6; if (Math.abs(X) + Z < 6.05 && keep(X, Z)) out.push([X, 0, Z, (rnd(n, 3) - 0.5) * 0.9, 0.85 + rnd(n, 4) * 0.35]); } return out; }
// cloth on a pole: a grid that ripples more toward its free end; way +1 flies to the right, -1 to the left
function flag(k, to, w, h, way, colour) {
  const X = 12, Y = 6, pos = new Float32Array(X * Y * 18), col = new Float32Array(X * Y * 18), g = new k.THREE.BufferGeometry(), c = new k.THREE.Color(); g.setAttribute('position', new k.THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new k.THREE.BufferAttribute(col, 3));
  let n = 0; for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) { c.set(colour(i, j)); for (let q = 0; q < 6; q++) c.toArray(col, n++ * 3); }
  const m = new k.THREE.Mesh(g, k.paint); m.castShadow = true; m.frustumCulled = false; to.add(m);
  m.wave = (t, open) => { let q = 0; const at = (i, j) => { const u = i / X, a = u * 6.5 - t * 9; pos[q++] = way * u * w * open * (0.94 + 0.03 * S(a)); pos[q++] = -(j / Y) * h * (1 - u * 0.12) + S(a + 0.8) * 0.09 * u - u * u * 0.12; pos[q++] = S(a) * 0.17 * u; }; for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) { at(i, j); at(i + 1, j); at(i + 1, j + 1); at(i, j); at(i + 1, j + 1); at(i, j + 1); } g.attributes.position.needsUpdate = true; };
  return m;
}
// the net of the goal: ribbons a pixel wide between knots; knots(p) moves each one
function net(k, to) {
  const W = 1.5, H = 1.42, D0 = 0.5, D1 = 1.0, knots = [], seg = [], grid = (nu, nv, f) => { const o = knots.length; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { knots.push(f(i / nu, j / nv)); if (i) seg.push([o + (i - 1) * (nv + 1) + j, o + i * (nv + 1) + j]); if (j) seg.push([o + i * (nv + 1) + j - 1, o + i * (nv + 1) + j]); } };
  grid(13, 6, (u, v) => [-W + 2 * W * u, H * (1 - v), -D0 - (D1 - D0) * v]); grid(13, 2, (u, v) => [-W + 2 * W * u, H, -D0 * v]);
  for (const s of [-1, 1]) grid(3, 6, (u, v) => [s * W, H * (1 - v), -(D0 + (D1 - D0) * v) * u]);
  const pos = new Float32Array(seg.length * 18), g = new k.THREE.BufferGeometry(), now = knots.map((p) => new k.THREE.Vector3(...p)), look = new k.THREE.Vector3(0, 0.5, 0.866), d = new k.THREE.Vector3(), e = new k.THREE.Vector3();
  g.setAttribute('position', new k.THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new k.THREE.BufferAttribute(new Float32Array(seg.length * 18).fill(0.92), 3));
  const m = new k.THREE.Mesh(g, k.paint); m.frustumCulled = false; m.layers.set(3); to.add(m);
  m.move = (hit, amp) => { knots.forEach((p, i) => { const q = Math.exp(-((p[0] - hit[0]) ** 2 + (p[1] - hit[1]) ** 2 * 1.3 + (p[2] - hit[2]) ** 2 * 0.6) / 0.3) * amp; now[i].set(p[0], p[1] + q * 0.42, p[2] - q); }); let n = 0; for (const [a, b] of seg) { d.subVectors(now[b], now[a]).cross(look).normalize().multiplyScalar(0.023); for (const [p, s] of [[a, -1], [a, 1], [b, 1], [a, -1], [b, 1], [b, -1]]) { e.copy(now[p]).addScaledVector(d, s).toArray(pos, n); n += 3; } } g.attributes.position.needsUpdate = true; };
  return m;
}

export default {
  soccer: {
    ground: { kind: 'plain', at: [0, 2.9, 3.5, 2.9], colours: ['#4e9f55', '#3f8d51', '#68bf64'], time: 0.3 }, hide: ['mat', 'mortars', 'yut'], pair: { both: fans, blend: 0.25 },
    build(k) {
      k.paint = k.part('soccer_ball', null).material; const y = yard(k), pitch = k.part('soccer_pitch', y), goal = k.group(y), ball = k.part('soccer_ball', y); pitch.position.z = goal.position.z = 3.95; k.part('soccer_goal', goal); goal.add(k.mesh(k.part('soccer_posts', null).geometry, k.glow('#f4fafd'))); const web = net(k, goal), HIT = [-0.78, 0.95, -0.72], isle = k.island;
      const flags = [-1, 1].map((d) => { const g = k.group(y); g.position.set(d * 2.25, 0, 1.55); k.part('soccer_pole', g); const f = flag(k, g, 1.75, 1.15, d, (i, j) => (i > 8 ? ((i + (j >> 1)) % 2 ? '#ffffff' : '#6c50b0') : j === 2 || j === 3 ? '#a890ff' : '#6c50b0')); f.position.y = 2.98; return [g, f, d]; });
      const tails = ['him', 'her'].map((w) => { dress(k, w, k.part('soccer_scarf', null)); return [1, -1].map((s) => { const e = k.part('soccer_tail', null); e.position.set(s * 0.13, 0.32, 0.27); e.userData.s = s; dress(k, w, e); return e; }); });
      const cards = k.hold('her', 'L', k.part('soccer_tickets', null), [0, 0, -0.15]), bits = k.dots(110), col = ['#6c50b0', '#8f78d4', '#ffffff', '#ffd84c', '#b4a0ec'].map(k.inv), v = new k.THREE.Vector3();
      return (s) => {
        const a = s.calm ? 1.7 : s.a, c = a - GOAL, up = s.pop(0, 0.3); pitch.scale.set(up, 1, up); goal.scale.setScalar(s.pop(0.04, 0.3));
        for (const [g, f, d] of flags) { g.scale.setScalar(s.pop(d < 0 ? 0.08 : 0.16)); g.rotation.z = -d * 0.12 + S(s.now * 5.2 + d) * 0.16; f.wave(s.now + d, 1); }
        // in from the lower right, a curve up into the corner; then down the net
        const fly = clamp01((c + 0.52) / 0.52), q = Math.max(0, c), drop = Math.min(1, q / 0.42), bounce = q > 0.42 ? Math.abs(S((q - 0.42) * 9)) * 0.22 * Math.exp(-(q - 0.42) * 5) : 0;
        if (c < 0) ball.position.set(3.3 + (HIT[0] - 3.3) * fly, 0.25 + (HIT[1] - 0.25) * fly + S(fly * PI) * 0.75, 7.4 + (3.95 + HIT[2] - 7.4) * fly); else ball.position.set(HIT[0] + q * 0.1, 0.34 + (HIT[1] - 0.34) * (1 - drop * drop) + bounce, 3.95 + HIT[2] - 0.3 * Math.exp(-q * 9) + Math.min(0.25, q * 0.4));
        ball.rotation.set(-fly * 9 - q * 2, 0, fly * 4); ball.scale.setScalar(a > 0.18 ? s.out * 1.12 : 0);
        web.move(HIT, c < 0 ? 0 : (c < 0.07 ? c / 0.07 : Math.exp(-(c - 0.07) * 3) * C((c - 0.07) * 13)) * 0.85 + 0.05);
        // the sheep keeps goal, and goes the wrong way
        const dive = ease((c + 0.14) / 0.24), land = ease((c - 0.12) / 0.2), b = isle.sheep; b.position.copy(k.at(0.12 + S(a * 11) * 0.12 * (1 - dive) + dive * 0.62, 4.0)); b.position.y = 0.07 + S(Math.min(1, dive * 0.5 + land * 0.5) * PI) * 0.34 + (c < -0.1 ? Math.abs(S(a * 11)) * 0.06 : 0); b.rotation.set(0, 0.02, -0.5 * dive * (1 - land), 'YXZ'); b.scale.setScalar(0.86 * s.pop(0.02)); isle.legs.scale.y = 1 - land * 0.8; isle.sheepBody.position.y = -0.22 * land; isle.sheepHead.rotation.z = -0.1; const shut = c > 0.4 && c < 0.9; isle.sOpen.visible = !shut; isle.sShut.visible = shut;
        const h = c > 0 ? Math.abs(S(c * 6.4)) : 0; for (const two of tails) for (const e of two) e.rotation.set(-0.25 * h, 0, e.userData.s * (0.1 + 0.5 * h * Math.min(1, c * 4)));
        cards.scale.setScalar(1.5 * s.pop(0.1));
        for (let i = 0; i < 110; i++) { const t = (c - rnd(i) * 0.25) / 1.15, side = i % 2 ? 1 : -1, [x, py] = s.px(v.copy(k.at(side * 2.1, 2.2, 1.2))), u = clamp01(t), sp = 1 - (1 - u) ** 3; bits.set(i, Math.round(x + (-side * (rnd(i, 2) * 62 - 14) * sp + S(u * 9 + i) * 4) * s.k), Math.round(py + ((30 + rnd(i, 3) * 58) * sp - u * u * 80) * s.k), t > 0 && t < 1 && s.out > 0.5 ? s.dot * (i % 3 ? 2 : 3) : 0, col[i % 5]); } bits.touch();
      };
    },
  },
  cherry: {
    ground: { kind: 'plain', at: [0, 2.7, 3.7, 2.9], colours: ['#c1b09d', '#ad9a89', '#ffd0e0'], time: 0.4 }, still: true, hide: ['mat', 'mortars', 'yut', 'pine'], pair: { ...blossom, blend: 0.3 },
    build(k) {
      const y = yard(k), LOBES = [[-1.35, 2.95, 0.15, 0.78], [-0.72, 3.45, 0, 0.78], [0.15, 3.75, 0, 0.9], [1.05, 3.5, -0.05, 0.8], [2.0, 3.0, 0.3, 0.72], [1.45, 2.75, 0.5, 0.6], [-0.65, 2.75, 0.45, 0.62], [0.4, 3.05, 0.45, 0.72]];
      const trees = [[-1, 2.8, 0.75, 1.06, 13], [1, 2.8, 0.75, 1, 13], [-1, 4.45, -0.35, 0.8, 6], [1, 4.5, -0.3, 0.76, 6]].map(([d, far, near, size, n], t) => {
        const g = k.group(y), wood = k.part('cherry_wood', g), set = { top: [], mid: [], low: [] }; g.position.set(d * far, 0, near); wood.scale.x = -d; g.scale.setScalar(size);
        LOBES.forEach(([x, h, z, r], l) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + l + t, q = Math.sqrt((i + 0.4) / n), up = (1 - q * q) * 0.42 - 0.08, w = q > 0.8 && i % 2 ? 'low' : up > 0.12 ? 'top' : 'mid'; set[w].push([-d * x + C(a) * q * r * 0.82, h + up * r, z + S(a) * q * r * 0.72, a, r * (1.0 + rnd(i + l * 13) * 0.4) * (n < 9 ? 1.35 : 1), 0.1 + (t >> 1) * 0.12 + Math.hypot(x * 0.7, (h - 1.6) * 0.6) * 0.17 + i * 0.016 * (13 / n)]); } });
        return { g, wood, d, all: Object.entries(set).map(([n, places]) => ({ places, m: k.many(`cherry_${n}`, places, { to: g }) })) };
      });
      const dots = trees.slice(0, 2).map(({ g, d }) => { const p = LOBES.flatMap(([x, h, z, r], l) => Array.from({ length: 9 }, (_, i) => { const a = rnd(i, l + 1) * 6.28, e = 0.15 + rnd(i, l + 20) * 1.1, q = r * 1.02; return [-d * x + C(a) * C(e) * q, h + S(e) * q * 0.62, z + Math.abs(S(a)) * C(e) * q * 0.95 + 0.08, a, 0.7 + rnd(i, 5) * 0.7, 0.45 + Math.abs(x) * 0.12]; })); return [k.many('cherry_dot', p, { to: g, fine: true }), p]; });
      const lie = rows(k, 1.2, 5.7, 0.62, (z) => Math.min(3.6, 6 - z)), fallen = k.many('cherry_petal', lie.map(([x, , z, , q], i) => [x, 0.1, z, i, q * 1.5]), { to: y, fine: true });
      const N = 300, FALL = 46, gust = k.dots(N + FALL), col = ['#ff9ab8', '#ffffff', '#ff8cb0', '#ffc2d4'].map(k.inv), v = new k.THREE.Vector3();
      return (s) => {
        const a = s.calm ? 2 : s.a, blow = S(s.now * 1.7) * 0.012 + Math.exp(-((a - 1.35) ** 2) / 0.12) * -0.035;
        for (const { g, wood, d, all } of trees) { const up = s.pop(d < 0 ? 0 : 0.06, 0.3); wood.scale.set(-d * up, up, up); g.rotation.z = blow; for (const { places, m } of all) m.grow((i) => s.pop(places[i][5] + (d < 0 ? 0 : 0.05), 0.3)); }
        for (const [m, p] of dots) m.grow((i) => s.pop(p[i][5], 0.25)); fallen.grow((i) => s.pop(0.7 + (i % 11) * 0.1, 0.25));
        // the wind takes the petals across from the left, in two breaths
        const { W } = k.view, [, base] = s.px(k.at(0, 2.1));
        for (let i = 0; i < N; i++) { const late = i % 5 > 2 ? 0.9 : 0, t = (a - 0.55 - late - rnd(i) * 0.7) / (1.05 + rnd(i, 2) * 0.4), u = clamp01(t), h = rnd(i, 3) + rnd(i, 4) - 1, y1 = base + (52 + S(u * 5.2 + late * 3) * 34 - u * 26 + h * (34 + 40 * u) + S(u * 11 + i) * 7) * s.k; gust.set(i, Math.round((-0.6 + u * 1.2) * W), Math.round(y1), t > 0 && t < 1 && s.out > 0.4 ? s.dot * (i % 5 === 0 ? 4 : i % 2 ? 3 : 2) : 0, col[i % 4]); }
        for (let i = 0; i < FALL; i++) { const u = (a * 0.55 + rnd(i, 6)) % 1, d = i % 2 ? 1 : -1, [x, py] = s.px(v.copy(k.at(d * (0.9 + rnd(i, 7) * 3.4), 1.4 + rnd(i, 8), 3.1 * (1 - u)))); gust.set(N + i, Math.round(x + S(u * 9 + i) * 6 * s.k), Math.round(py), a > 0.7 && s.out > 0.5 ? s.dot * (i % 3 ? 2 : 3) : 0, col[(i + 1) % 4]); } gust.touch();
      };
    },
  },
  daffodil: {
    ground: [{ kind: 'field', at: [0, 4.6, 4.4, 1.9], colours: ['#41642e', '#2c4f35', '#4a6d2f'], time: 0.35 }, YARD], hide: ['mat', 'mortars', 'yut'], pair: { ...victory, blend: 0.3 },
    build(k) {
      const y = yard(k), place = [...rows(k, 3.25, 5.8, 0.52, (z) => 6 - z), ...rows(k, 1.3, 2.9, 0.55, () => 4, (x, z) => Math.abs(x) > 1.75 && Math.abs(Math.abs(x) - 3.1) > 0.25 && Math.hypot(x + 2.5, (z - 1.5) * 0.9) > 0.85), ...rows(k, 5.2, 6.1, 0.4, (z) => 6.1 - z).map(([x, y, z, t]) => [x, y, z, t, 0.62])], white = place.filter((_, i) => i % 5 === 2), gold = place.filter((_, i) => i % 5 !== 2), when = ([x, , z]) => 0.05 + (x + 4) * 0.055 + (z - 1.3) * 0.03;
      const sets = [['daffodil_yellow', gold], ['daffodil_white', white]].map(([n, p]) => [k.many(n, p, { to: y }), p]), green = k.many('daffodil_leaf', place.map(([x, h, z, t, q]) => [x + 0.08, h, z - 0.05, t * 7, q]), { to: y, fine: true }); fingers(k, 'him', 'L', 'spring_v', [0, 0, -0.08]);
      return (s) => {
        const wind = (x, z) => S(s.now * 2.3 - x * 0.9 + z * 0.5) * 0.08;
        for (const [m, p] of sets) m.grow((i) => s.pop(when(p[i]), 0.32), (i) => [0, wind(p[i][0], p[i][2])]); green.grow((i) => s.pop(when(place[i]) - 0.06), (i) => [0, wind(place[i][0], place[i][2]) * 0.7]);
      };
    },
  },
  mat: {
    ground: { kind: 'plain', at: [0, 3.15, 2.3, 1.7], box: true, colours: ['#a3c94f', '#8bb747', '#adc053'], time: 0.25 }, hide: ['mat', 'mortars', 'yut'], pair: { both: belly, blend: 0.38 },
    build(k) {
      const y = yard(k), cloth = k.part('mat_cloth', y), roll = k.part('mat_roll', y), giant = k.part('mat_giant', y), phone = k.hold('her', 'L', new k.THREE.Group(), [-0.3, 0, 0]); k.part('mat_phone', phone);
      cloth.position.set(0, 0.03, 1.55); giant.position.set(0.05, 0, 0.85); const star = k.dots(9), white = k.inv('#ffffff'), v = new k.THREE.Vector3();
      return (s) => {
        const open = (s.calm ? 1 : ease(s.a / 0.32)) * s.out, left = 1 - open; cloth.scale.set(s.out, 1, Math.max(0.001, open)); roll.position.set(0, 0.05 + left * 0.17, 1.55 + 3.2 * open); roll.scale.set(s.out, left * 0.4 + 0.001, left * 0.4 + 0.001); roll.rotation.x = open * 9;
        giant.scale.setScalar(s.pop(0.1, 0.4)); giant.rotation.z = s.calm ? 0 : S(clamp01((s.a - 0.1) / 0.7) * 9) * 0.05 * (1 - clamp01((s.a - 0.1) / 0.7)); phone.scale.setScalar(1.15 * s.pop(0.5));
        const c = s.a - SNAP, f = c > 0 && c < 0.3 && !s.calm ? S((c / 0.3) * PI) : 0; phone.getWorldPosition(v); const [px, py] = s.px(v); for (let i = 0; i < 9; i++) { const d = i && (i % 2 ? 1 : 0.66), a = (i * PI) / 4; star.set(i, Math.round(px + C(a) * 9 * f * d * s.k), Math.round(py + (4 + S(a) * 9 * f * d) * s.k), f > 0.05 ? s.dot * (i ? 2 : 5) : 0, white, 1.4); } star.touch();
      };
    },
  },
  lake: {
    ground: [{ kind: 'plain', at: [0, 3.2, 4.2, 2.45], colours: ['#ddbb7e', '#c99a66', '#e8d0b0'], time: 0.3 }, { kind: 'water', at: [0, 3.88, 2.2, 1.14], colours: ['#7cbce0', '#4c98cc', '#f4fafd'], delay: 0.08 }], hide: ['mat', 'mortars', 'yut', 'pine'], pair: { both: stroll, blend: 0.18 },
    build(k) {
      const y = yard(k), at = [[-3.4, 0.8, 1.08], [-4.0, 1.7, 0.85], [2.7, 1.1, 1.0], [3.8, 1.5, 0.95]], small = [[-3.65, 2.35, 0.85], [3.35, 2.65, 0.85], [2.65, 3.25, 0.5], [-3.0, 3.05, 0.5]];
      const grove = [['lake_tree', at, 1.9, 0.02], ['lake_sapling', small, 2.3, 0.12]].map(([n, list, turn, from]) => { const p = list.map(([x, z, q], i) => [x, 0, z, i * turn, q]); return [k.many(n + '_wood', p, { to: y, fine: true }), k.many(n + '_leaf', p, { to: y, fine: true }), from]; });
      const ring = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 2 * PI + rnd(i) * 0.12; return [C(a) * 2.32, 0.03, 3.88 + S(a) * 1.25, i, 0.55 + rnd(i, 2) * 0.55]; }), stones = k.many('lake_stone', ring, { to: y }), tufts = k.many('lake_grass', ring.filter((_, i) => i % 2).map(([x, , z, , q], i) => [x * 1.09, 0.02, 3.88 + (z - 3.88) * 1.12, i * 2, q * 1.2]), { to: y, fine: true });
      const vs = [fingers(k, 'him', 'L'), fingers(k, 'her', 'R')], glint = k.dots(26, true), white = k.inv('#ffffff'), v = new k.THREE.Vector3();
      return (s) => {
        for (const [wood, leaf, from] of grove) { const sway = (i) => [0, S(s.now * 1.7 + i * 2 + from * 9) * 0.03]; wood.grow((i) => s.pop(from + i * 0.05), sway); leaf.grow((i) => s.pop(from + 0.1 + i * 0.05), sway); } stones.grow((i) => s.pop(0.12 + i * 0.012)); tufts.grow((i) => s.pop(0.2 + i * 0.02), (i) => [0, S(s.now * 2 + i) * 0.08]);
        const up = ease((s.a - TURN + 0.02) / 0.15); for (const o of vs) o.scale.setScalar(Math.max(0.001, up * s.out));
        for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i, 2)) * 0.86, [x, py] = s.px(v.copy(k.at(C(a) * r * 2.15, 3.88 + S(a) * r * 1.1, 0.06))), tw = S(s.now * (3 + rnd(i, 3) * 3) + i * 2); glint.set(i, Math.round(x), Math.round(py), s.a > 0.45 && s.out > 0.7 && tw > 0.45 ? s.dot * (tw > 0.85 ? 3 : 1) : 0, white, 1.2); } glint.touch();
      };
    },
  },
  daisy: {
    ground: [{ kind: 'plain', at: [0, 4.5, 3.8, 1.9], colours: ['#6c9639', '#4a6d2f', '#8bb747'], time: 0.35 }, YARD], hide: ['mat', 'mortars', 'yut'], pair: { both: peer, blend: 0.3 },
    build(k) {
      const y = yard(k), D = [[-2.45, 3.35, 3.1, 1.04, 0.75, 0.25], [2.42, 3.45, 2.55, 0.97, 0.75, -0.25], [-0.75, 4.75, 1.05, 0.72, 0.62, 0.12], [0.85, 4.95, 0.72, 0.66, 0.6, -0.15]];
      const all = D.map(([x, z, h, r, tx, tz], i) => { const g = k.group(y), stem = k.part('daisy_stem', g), head = k.part('daisy_head', g); g.position.set(x, 0, z); head.position.set(0, h, 0.02); stem.scale.set(1 + h * 0.18, h, 1 + h * 0.18); return { g, stem, head, h, r, tx, tz, i }; });
      const buds = [[-1.75, 4.05, 1.25, 1], [1.75, 4.2, 0.95, 0.9]].map(([x, z, h, q], i) => { const g = k.group(y), stem = k.part('daisy_stem', g), b = k.part('daisy_bud', g); g.position.set(x, 0, z); b.position.y = h - 0.05; b.scale.setScalar(q * 1.15); stem.scale.set(0.8, h, 0.8); return g; });
      const leaves = rows(k, 3.5, 5.7, 0.55, (z) => 5.9 - z), green = k.many('daisy_leaf', leaves, { to: y, fine: true });
      const cam = new k.THREE.Group(); k.part('daisy_camera', cam); k.part('daisy_strap', cam); const him = dress(k, 'him', cam);
      return (s) => {
        for (const f of all) { const q = 0.06 + f.i * 0.09, up = s.pop(q, 0.42), open = s.calm ? s.out : ease((s.a - q - 0.16) / 0.34) * s.out, w = S(s.now * 1.7 + f.i * 1.4); f.g.scale.set(Math.min(1, up * 1.2) + 1e-3, up + 1e-3, Math.min(1, up * 1.2) + 1e-3); f.g.rotation.set(0.02 * w, 0, 0.045 * w + f.tz * -0.12); f.head.rotation.set(f.tx, s.now * 0.05 + f.i, 0, 'ZXY'); f.head.rotation.z = -f.tz + w * 0.05; const z = f.r * (0.25 + 0.75 * open); f.head.scale.set(z, f.r * (1.6 - 0.6 * open), z); }
        buds.forEach((g, i) => { g.scale.setScalar(s.pop(0.2 + i * 0.1)); g.rotation.z = S(s.now * 2 + i) * 0.07; }); green.grow((i) => s.pop(0.02 + (i % 7) * 0.035), (i) => [0, S(s.now * 1.8 + i) * 0.06]);
        const b = him.torso.rotation.x; cam.position.set(0, 0.0, 0.42); cam.rotation.set(-b * 0.85, 0, S(s.now * 3) * 0.04); cam.scale.setScalar(1.05 * s.pop(0.08));
      };
    },
  },
  deck: {
    ground: [{ kind: 'field', at: [0, 3.0, 5.2, 3.3], colours: ['#537933', '#41642e', '#6c9639'], time: 0.3 }, { kind: 'plain', at: [0, 2.12, 5.6, 0.95], box: true, colours: ['#4e251b', '#452e2f', '#51272c'], time: 0.2 }], hide: ['mat', 'mortars', 'yut'], pair: { ...point, blend: 0.3 },
    build(k) {
      const y = yard(k), floor = k.part('deck_floor', y), rails = k.many('deck_rail', [-3.9, -2.6, -1.3, 0, 1.3, 2.6].map((x) => [x, 0.1, 1.38]), { to: y }), last = k.part('deck_post', y); last.position.set(3.9, 0.1, 1.38);
      const front = rows(k, 3.4, 5.9, 0.28, (z) => 6 - z), dry = [...rows(k, 0.35, 1.05, 0.26, (z) => 4.6)], green = k.many('deck_reed', front.map(([x, h, z, t, q]) => [x, h, z, t * 7, q * Math.min(1.35, (z - 2.55) * 0.55 + Math.max(0, Math.abs(x) - 1.7) * 0.8)]), { to: y, fine: true }), gold = k.many('deck_dry', dry, { to: y, fine: true }), tall = front.filter(([x, , z], i) => i % 7 === 4 && z + Math.abs(x) * 0.7 > 4.3), plumes = k.many('deck_dry', tall.map(([x, h, z, t]) => [x, h, z, t * 7, 0.88]), { to: y, fine: true }), sheep = k.island.sheep; gold.receiveShadow = false; fingers(k, 'her', 'L', 'spring_point', [0, 0.9, 0]); fingers(k, 'her', 'R', 'spring_point', [0, 0.6, 0]);
      return (s) => {
        // the wind goes over the field in waves, from left to right
        const wind = (x, z) => { const p = S(s.now * 3.4 - x * 1.15 - z * 0.7); return 0.12 + 0.32 * Math.max(0, p) + 0.06 * p; };
        floor.scale.set(s.pop(0, 0.3), 1, s.out); rails.grow((i) => s.pop(0.08 + i * 0.035)); last.scale.setScalar(s.pop(0.3)); sheep.position.copy(k.at(-2.3, 2.1)); sheep.position.y = 0.17; plumes.grow((i) => s.pop(0.15 + i * 0.02), (i) => [0, -1.2 * wind(tall[i][0], tall[i][2])]);
        green.grow((i) => s.pop(0.05 + (front[i][0] + 3) * 0.05), (i) => [0, -wind(front[i][0], front[i][2])]); gold.grow((i) => s.pop(0.02 + (dry[i][0] + 5) * 0.03), (i) => [0, -wind(dry[i][0], dry[i][2])]);
      };
    },
  },
};
