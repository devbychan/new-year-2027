// Fireworks as single pixels, their paths worked out in the vertex shader from the time alone, so any moment can be jumped to.
import * as THREE from 'three';
import { inv } from './looks.js';
import { FX, rng, Dots } from './sky.js';
import { BURSTS } from '../timeline.js';

const COL = { gold: ['#ffd98a', '#f59c4c'], pink: ['#ff9ec0', '#d23c50'], cyan: ['#5deff9', '#4d89c0'], green: ['#a8f0b0', '#5fa04c'], white: ['#ffffff', '#b0d0f0'] };
const RISE = 0.8, TRAIL = 9;
const VS = /* glsl */`
attribute vec2 aFrom, aVel; attribute vec4 aTime; attribute vec3 aHot, aCool; uniform float uT, uK; uniform vec2 uHalf; varying vec3 vC;
void main(){
  float age = uT - aTime.x - aTime.y, life = aTime.z, k = clamp(age / life, 0.0, 1.0);   // aTime: birth, lag, life, gravity
  float drag = 2.6, e = (1.0 - exp(-drag * max(age, 0.0))) / drag;
  vec2 p = floor(aFrom * uHalf + (aVel * e - vec2(0.0, aTime.w * age * age)) * uK) + 0.5;
  bool gone = age <= 0.0 || age > life || (k > 0.55 && fract(sin(dot(aVel, vec2(12.9, 78.2)) + floor(uT * 14.0)) * 43758.5) < (k - 0.55) * 2.0);
  float tail = aTime.y * 7.0;
  vC = mix(mix(vec3(1.6), aHot * 1.7, smoothstep(0.0, 0.16, k)), aCool * 1.25, smoothstep(0.45, 1.0, k)) * (1.0 - 0.55 * min(1.0, tail)) ;
  gl_PointSize = (aTime.y < 0.01 ? (k < 0.12 ? 3.0 : k < 0.75 ? 2.0 : 1.0) : aTime.y < 0.1 && k < 0.5 ? 2.0 : 1.0) + (uK > 1.5 && aTime.y < 0.01 && k < 0.6 ? 1.0 : 0.0);
  gl_Position = gone ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
}`;
const FS = 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 0.3); }';

function sparks(kind, radius, r) {
  const out = [], ring = (n, R, wob = 0.05) => { const o = r() * 6; for (let i = 0; i < n; i++) { const a = o + (i / n) * Math.PI * 2, q = R * (1 - wob + r() * wob * 2); out.push([Math.cos(a) * q, Math.sin(a) * q, 1.5 + r() * 0.5, 5]); } };
  if (kind === 'ring') { ring(34, radius); ring(24, radius * 0.66); ring(14, radius * 0.34); }
  if (kind === 'double') { ring(40, radius, 0.02); ring(32, radius * 0.8); ring(22, radius * 0.54); ring(12, radius * 0.27); }
  if (kind === 'willow') for (let i = 0; i < 110; i++) { const a = r() * Math.PI * 2, q = radius * Math.sqrt(0.15 + r() * 0.85); out.push([Math.cos(a) * q, Math.sin(a) * q * 0.8 + 14, 2.1 + r() * 0.8, 11]); }
  return out;
}

class Bursts extends THREE.Points {
  constructor(max) {
    const g = new THREE.BufferGeometry(), A = (n) => new THREE.BufferAttribute(new Float32Array(max * n), n);
    g.setAttribute('position', A(3)); g.setAttribute('aFrom', A(2)); g.setAttribute('aVel', A(2)); g.setAttribute('aTime', A(4)); g.setAttribute('aHot', A(3)); g.setAttribute('aCool', A(3));
    super(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uT: { value: 0 }, uHalf: { value: new THREE.Vector2(1, 1) }, uK: { value: 1 } } }));
    this.max = max; this.head = 0; this.layers.set(FX); this.frustumCulled = false; this.position.z = 5;
    g.attributes.aTime.array.fill(1e6);
  }
  add(t, x, y, radius, colour, kind, r) {
    const a = this.geometry.attributes, [hot, cool] = (kind === 'willow' ? ['#ffe6a8', '#ffc67a'] : COL[colour]).map(inv);
    for (const [vx, vy, life, grav] of sparks(kind, radius, r)) for (let j = 0; j < TRAIL; j++) {
      const i = this.head; this.head = (this.head + 1) % this.max;
      a.aFrom.setXY(i, x, y); a.aVel.setXY(i, vx * 2.6, vy * 2.6); a.aTime.setXYZW(i, t, j * (kind === 'willow' ? 0.05 : 0.024), life, grav);
      a.aHot.setXYZ(i, hot.r, hot.g, hot.b); a.aCool.setXYZ(i, cool.r, cool.g, cool.b);
    }
    for (const k in a) a[k].needsUpdate = true;
  }
}

export class Fireworks {
  constructor(view) {
    this.view = view;
    const count = { ring: 72, double: 106, willow: 110 };
    this.film = new Bursts(BURSTS.reduce((n, b) => n + count[b[5]] * TRAIL, 0));
    const r = rng(99);
    for (const [t, x, y, R, c, kind] of BURSTS) this.film.add(t, x, y, R, c, kind, r);
    this.live = new Bursts(106 * TRAIL * 5);          // the ones the viewer sets off
    this.trails = new Dots(BURSTS.length * 9 + 27, false, 0.3); this.trails.position.z = 4;
    this.taps = []; this.lastTap = -9;
    this.tint = new THREE.Color();
    view.sky.add(this.film, this.live, this.trails);
    this.gold = inv('#ffd98a');
  }

  tap(px, py, now) {                                  // at most two a second, for eyes sensitive to flashing
    if (now - this.lastTap < 0.5) return false;
    this.lastTap = now;
    const { W, H } = this.view, x = px / (W / 2), y = Math.max(0.3, py / (H / 2)), c = ['gold', 'pink', 'cyan', 'green', 'white'][Math.floor(Math.random() * 5)];
    this.live.add(now + 0.45, x, y, 40 + Math.random() * 18, c, Math.random() < 0.5 ? 'ring' : 'double', Math.random);
    this.taps.push({ at: now + 0.45, x, y, c }); if (this.taps.length > 3) this.taps.shift();
    return true;
  }

  // returns how much light the bursts throw on the yard, and its colour
  update(t, now, mortars) {
    const { W, H } = this.view, hw = W / 2, hh = H / 2;
    for (const [b, q] of [[this.film, t], [this.live, now]]) { b.material.uniforms.uT.value = q; b.material.uniforms.uHalf.value.set(hw, hh); b.material.uniforms.uK.value = this.view.k; }
    let n = 0, light = 0;
    const trail = (at, rise, x, y, m, q) => { for (let j = 0; j < 9; j++, n++) { const k = (q - (at - rise) - j * 0.035) / rise; if (k <= 0 || k >= 1) { this.trails.set(n, 0, 0, 0); continue; } const e = 1 - (1 - k) ** 2; this.trails.set(n, m[0] + (x * hw - m[0]) * e + (j ? Math.sin(j * 9 + q * 30) * 0.8 : 0), m[1] + (y * hh - m[1]) * e, j < 2 ? 2 : 1, this.gold, 1.4 - j * 0.12); } };
    const shine = (at, c, q, power) => { const a = q - at; if (a < 0 || a > 1.4) return; const v = power * (1 - Math.exp(-a * 14)) * Math.exp(-a * 2.6); if (v > light) { light = v; this.tint.copy(new THREE.Color(COL[c][0])); } };
    BURSTS.forEach(([at, x, y, , c, , big], i) => { if (big) trail(at, RISE, x, y, mortars[i % 4], t); else for (let j = 0; j < 9; j++, n++) this.trails.set(n, 0, 0, 0); shine(at, c, t, big ? 1 : 0.35); });
    for (let i = 0; i < 3; i++) { const p = this.taps[i]; if (p) { trail(p.at, 0.45, p.x, p.y, mortars[i % 4], now); shine(p.at, p.c, now, 0.8); } else for (let j = 0; j < 9; j++, n++) this.trails.set(n, 0, 0, 0); }
    this.trails.touch();
    return light;
  }
}
