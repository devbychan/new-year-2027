// The village the card opens on: small islands with lit houses round the big one, strings of lights, paper lanterns, fireflies.
// It is only there at the start; as the camera comes in, the islands drift apart and out of the picture.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Dots, rng } from './sky.js';
import { inv } from './looks.js';
import { ease, clamp01 } from '../timeline.js';

// x, y: from the middle of the big island, across and up the picture; z: towards the camera; s: size; then what stands on it
const ISLES = [
  { x: -8.6, y: 5.6, z: -14, s: 1.05, turn: 0.35, houses: [[-0.7, -0.5, 1, 'tile'], [1.15, 0.5, 0.78, 'straw']], trees: [[-1.9, 0.9, 1, 1], [0.6, -1.5, 0.9, 0], [2.1, -0.7, 0.8, 1]] },
  { x: 8.3, y: 8.2, z: -16, s: 1, turn: -0.4, houses: [[0.2, -0.4, 1.12, 'plum']], trees: [[-1.7, 0.3, 1.1, 1], [1.9, 0.6, 0.85, 1], [-0.6, -1.7, 0.9, 0]] },
  { x: -4.4, y: 11.6, z: -18, s: 0.66, turn: 0.1, houses: [[0, -0.2, 1.1, 'straw']], trees: [[-1.7, 0.2, 1, 0], [1.6, 0.5, 1, 1]] },
  { x: 9.0, y: -6.0, z: 14, s: 1, turn: -0.25, houses: [[-0.9, -0.4, 0.95, 'tile'], [1.0, 0.3, 0.8, 'plum']], trees: [[2.1, -0.9, 0.9, 0], [-2.1, 0.7, 0.9, 1]] },
  { x: -8.8, y: -7.0, z: 15, s: 1.1, turn: 0.3, houses: [[0.5, -0.5, 1.05, 'plum'], [-1.3, 0.35, 0.78, 'straw']], trees: [[2.1, 0.5, 1, 1], [-0.5, -1.7, 1, 0]] },
  { x: 1.2, y: -12.2, z: 18, s: 1.2, turn: 0, houses: [[-1.2, -0.4, 0.95, 'tile'], [0.9, 0, 0.9, 'straw']], trees: [[2.2, -0.5, 1, 1], [-2.3, 0.4, 0.8, 1], [0, -1.8, 1, 0]] },
];
const STRINGS = [[0, 2], [2, 1], [4, 5], [5, 3]];
const ROOF = { tile: ['#5d6291', '#4e59a7'], plum: ['#986872', '#715774'], straw: ['#cf9a63', '#c2835f'] };

const paint = (g, c, m) => {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (m) g.applyMatrix4(m);
  const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.computeVertexNormals(); return g;
};
const at = (x, y, z, s = 1, turn = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), new THREE.Vector3(s, s, s));
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

// a roof with a hollow slope and corners that turn up
function roof(kind) {
  const N = 12, M = 4, L = 1.12, D = 0.92, tile = kind !== 'straw', out = [];
  const p = (u, v, side) => [u * L * (1 - 0.16 * (1 - v)), 0.78 + 0.66 * (tile ? (1 - v) ** 1.45 : 1 - v ** 1.8) + (tile ? 0.2 * u ** 4 * v : 0), side * v * D];
  for (let i = 0; i < N; i++) {
    const a = -1 + (2 * i) / N, b = a + 2 / N, tri = [];
    for (const side of [1, -1]) for (let j = 0; j < M; j++) { const q = [p(a, j / M, side), p(b, j / M, side), p(a, (j + 1) / M, side), p(b, (j + 1) / M, side)]; tri.push(...(side > 0 ? [q[0], q[2], q[1], q[1], q[2], q[3]] : [q[0], q[1], q[2], q[1], q[3], q[2]])); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri.flat()), 3)); g.computeVertexNormals(); out.push(paint(g, ROOF[kind][i % 2]));
  }
  if (tile) out.push(paint(box(1.94, 0.11, 0.14, 0, 1.47, 0), '#868eac'));
  return out;
}

function house(kind, m, solid, glow) {
  const parts = [paint(box(2.0, 0.16, 1.4, 0, 0.08, 0), '#a092a8'), paint(box(1.64, 0.76, 1.06, 0, 0.54, 0), '#e0b26e'), ...roof(kind)];
  for (const x of [-0.82, -0.28, 0.28, 0.82]) parts.push(paint(box(0.09, 0.78, 0.08, x, 0.55, 0.55), '#763427'));
  parts.push(paint(box(0.24, 0.7, 0.24, 0.62, 1.42, -0.42), '#9a3d20'));
  for (const g of parts) solid.push(g.applyMatrix4(m));
  for (const [w, h, d, x, y, z] of [[0.36, 0.42, 0.04, -0.55, 0.56, 0.56], [0.36, 0.56, 0.04, 0, 0.5, 0.56], [0.36, 0.42, 0.04, 0.55, 0.56, 0.56], [0.04, 0.36, 0.44, 0.84, 0.56, 0], [0.04, 0.36, 0.44, -0.84, 0.56, 0]]) glow.push(paint(box(w, h, d, x, y, z), '#ffffff', m));
}

function tree(x, z, s, blossom, solid) {
  const m = at(x, 0, z, s), add = (g, c) => solid.push(paint(g, c, m));
  add(new THREE.CylinderGeometry(0.07, 0.13, 0.9, 5).translate(0, 0.45, 0), '#6d4431');
  if (blossom) [[0, 1.2, 0, 0.52, '#dc81b5'], [-0.4, 0.98, 0.12, 0.36, '#f7c1b0'], [0.4, 1.0, 0.1, 0.38, '#dc81b5'], [0.08, 1.52, 0.05, 0.34, '#f7c1b0']].forEach(([a, b, c, r, col]) => add(new THREE.IcosahedronGeometry(r, 0).translate(a, b, c), col));
  else [[0.56, 0.7, 0.75, '#224b45'], [0.45, 0.62, 1.12, '#346a55'], [0.31, 0.55, 1.5, '#519c60']].forEach(([r, h, y, col]) => add(new THREE.ConeGeometry(r, h, 7).translate(0, y, 0), col));
}

function isle(o, i) {
  const solid = [], glow = [], r = rng(31 + i * 7);
  const wob = (g, k) => { const p = g.attributes.position, seen = {}; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), key = Math.round(Math.atan2(z, x) * 20); if (Math.hypot(x, z) < 0.01) continue; const f = (seen[key] ??= 1 + (r() - 0.5) * k); p.setX(j, x * f); p.setZ(j, z * f); } return g; };
  solid.push(paint(wob(new THREE.CylinderGeometry(2.9, 2.75, 0.34, 11).translate(0, -0.17, 0), 0.1), '#6d8e42'));
  solid.push(paint(wob(new THREE.CylinderGeometry(2.6, 1.55, 1.0, 9).translate(0, -0.82, 0), 0.16), '#86483a'), paint(wob(new THREE.CylinderGeometry(1.5, 0.25, 1.3, 7).translate(0.1, -1.92, 0), 0.24), '#622c25'));
  solid.push(paint(new THREE.CylinderGeometry(1.25, 1.25, 0.04, 9).translate(0, 0.01, 1.05), '#cf9a63'));
  for (const [x, z, s, kind] of o.houses) house(kind, at(x, 0, z, s, (r() - 0.5) * 0.3), solid, glow);
  for (const [x, z, s, b] of o.trees) tree(x, z, s, b, solid);
  for (const x of [-1.05, 1.15]) { solid.push(paint(box(0.06, 0.72, 0.06, x, 0.36, 1.75), '#4b201f')); glow.push(paint(box(0.24, 0.28, 0.24, x, 0.82, 1.75), '#ffffff')); }
  return [mergeGeometries(solid), mergeGeometries(glow)];
}

export class Village {
  constructor(view, scene, paper) {
    this.view = view; this.group = new THREE.Group(); scene.add(this.group);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
    this.isles = ISLES.map((o, i) => { const [a, b] = isle(o, i), g = new THREE.Group(); g.add(new THREE.Mesh(a, mat), new THREE.Mesh(b, paper)); g.scale.setScalar(o.s); this.group.add(g); return g; });
    this.lights = new Dots(STRINGS.length * 33, 2); view.front.add(this.lights); this.lights.position.z = 5;
    this.flies = new Dots(34, true, 0.3); view.front.add(this.flies); this.flies.position.z = 6;
    this.lanterns = new Dots(24 * 3); view.sky.add(this.lanterns); this.lanterns.position.z = 8;
    this.star = new Dots(2 * 16, 2); view.sky.add(this.star); this.star.position.z = 1;
    const r = rng(77); this.f = Array.from({ length: 34 }, () => [r(), r(), r(), r()]); this.l = Array.from({ length: 24 }, () => [r(), r(), r(), r()]);
    this.c = ['#ffe7a3', '#ffb45c', '#ff9ab8', '#fff6d8', '#f07a3c'].map(inv); this.p = new THREE.Vector3(); this.ends = ISLES.map(() => [0, 0]); this.on = true;
  }

  // on: whether we are at the start at all; t: film time; open: seconds since the card began to open
  update(on, t, open, now, calm) {
    const go = clamp01((t - 0.6) / 5), away = ease(go), show = on && go < 1, dots = [this.lights, this.flies, this.lanterns, this.star];
    this.group.visible = show; for (const d of dots) d.visible = show; if (!show) return;
    const { view } = this, { W, H, k: K, right: R, up: U, dir: D } = view, hw = W / 2, hh = H / 2, wide = W > H, px = Math.max(1, Math.round(K)), time = calm ? 0 : now;
    const part = 1 + away * away * 2.2, dim = 1 - clamp01((go - 0.55) / 0.4), strung = clamp01((open - 0.9) / 0.6);   // the strings of lights wait behind the closed card
    // Leave room for the outer islands on narrow screens and the lowest island on short ones.
    const spreadX = wide ? Math.min(2.2, 1.55 * W / H) : 1.01;
    const spreadY = wide ? 0.75 : Math.min(1.3, Math.max(1.12, 0.61 * H / W));
    this.isles.forEach((g, i) => {
      const o = ISLES[i], x = o.x * spreadX * part;
      const offsetY = Math.max(o.y * spreadY, -12.5 * Math.max(1.38, H / W) * 0.83 + 4.6);
      const y = offsetY * part + Math.sin(time * 0.8 + i * 1.9) * 0.16;
      g.position.set(0, 0, 0).addScaledVector(R, x).addScaledVector(U, y).addScaledVector(D, o.z); g.rotation.y = Math.atan2(D.x, D.z) + o.turn;
      this.ends[i] = view.toPx(this.p.copy(g.position).addScaledVector(U, 1.5 * o.s));
    });
    STRINGS.forEach(([a, b], s) => { const A = this.ends[a], B = this.ends[b], sag = Math.hypot(A[0] - B[0], A[1] - B[1]) * 0.16; for (let j = 0; j < 33; j++) { const q = j / 32, bulb = j % 4 === 0, lit = Math.sin(time * 2 + j * 1.7 + s) > -0.7; this.lights.set(s * 33 + j, Math.round(A[0] + (B[0] - A[0]) * q), Math.round(A[1] + (B[1] - A[1]) * q - Math.sin(Math.PI * q) * sag), dim > 0.1 && strung > 0 ? (bulb ? 3 : 1) * px : 0, this.c[bulb ? (j / 4) % 3 : 1], (bulb ? (lit ? 1.3 : 0.75) : 0.55) * strung); } });
    this.lights.touch();
    this.f.forEach(([a, b, c, d], i) => { const f = Math.sin(time * (0.8 + c) + d * 9); this.flies.set(i, Math.round(((a * 2 - 1) * 0.96 + Math.sin(time * 0.35 + d * 7) * 0.05) * hw), Math.round(((b * 2 - 1) * 0.72 - 0.16 + Math.sin(time * 0.5 + c * 8) * 0.03) * hh), f > -0.2 && dim > d * 0.9 ? (f > 0.6 ? 3 : 2) * px : 0, this.c[i % 4 === 3 ? 2 : 0], 1.3); });
    this.flies.touch();
    this.l.forEach(([a, b, c, d], i) => { const y = ((b + (open + t) * (0.022 + c * 0.02)) % 1) * 2.1 - 0.95, x = (a * 2 - 1) * 0.95 + Math.sin(time * 0.4 + d * 8) * 0.03, s = dim > d * 0.9 ? (2 + Math.round(c * 2)) * px : 0, X = Math.round(x * hw), Y = Math.round(y * hh);
      this.lanterns.set(i * 3, X, Y, s ? s * 2 : 0, this.c[1], 1.1); this.lanterns.set(i * 3 + 1, X, Y + s, s ? s * 2 - px : 0, this.c[0], 1.1); this.lanterns.set(i * 3 + 2, X, Y - s, s ? Math.max(1, s - 1) : 0, this.c[4], 1.2); });
    this.lanterns.touch();
    [[2.6, -0.9, 0.9], [4.4, -0.3, 0.98]].forEach(([from, x, y], s) => { const a = (open + t - from) / 0.9; for (let j = 0; j < 16; j++) { const q = a * 1.3 - j * 0.02, live = a > 0 && q > 0 && q < 1; this.star.set(s * 16 + j, Math.round((x + q * 0.95) * hw), Math.round((y - q * 0.3) * hh), live ? Math.max(1, 3 - Math.floor(j / 5)) * px : 0, this.c[3], 1.2 - j * 0.05); } });
    this.star.touch();
  }
}
