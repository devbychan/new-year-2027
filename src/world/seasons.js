// The same yard through the year: snow, blossom, red leaves; what falls from the sky; the northern lights; ground that turns to ice or water.
import * as THREE from 'three';
import { inv } from './looks.js';
import { Dots, rng } from './sky.js';
import { ease } from '../timeline.js';

const uSnow = { value: 0 }, uBloom = { value: 0 }, uFall = { value: 0 };
// Up to two patches of other ground. Each is an ellipse (or a box) in the frame one sees the island in: middle r, f and half sizes.
const P = 2, uPo = { value: Array.from({ length: P }, () => new THREE.Vector4()) }, uPx = { value: Array.from({ length: P }, () => new THREE.Vector4()) }, uPt = { value: 0 };
const [uPa, uPb, uPc] = [0, 1, 2].map(() => ({ value: Array.from({ length: P }, () => new THREE.Color()) }));
export const KINDS = { plain: 0, water: 1, ice: 2, wet: 3, field: 4 };
export function ground(list, a, out, now) {
  uPt.value = now;
  for (let i = 0; i < P; i++) {
    const g = list[i]; if (!g) { uPx.value[i].set(0, 0, 0, 0); continue; } const [r, f, w, h] = g.at ?? [0, 1.45, 3.45, 3.2];
    uPo.value[i].set(r, f, w, h); uPx.value[i].set(ease((a - (g.delay ?? 0)) / (g.time ?? 0.55)) * 1.12, KINDS[g.kind ?? 'plain'], out, g.box ? 1 : 0);
    [uPa, uPb, uPc].forEach((u, k) => u.value[i].set(g.colours[k] ?? g.colours[0]).multiplyScalar(k === 2 ? g.shine ?? 1 : 1));
  }
}
const PATCH = `
  uniform vec4 uPo[2], uPx[2]; uniform vec3 uPa[2], uPb[2], uPc[2]; uniform float uPt;
  float hash2(vec2 p){ return fract(sin(dot(floor(p), vec2(41.3, 289.1))) * 43758.55); }
  // how deep inside a patch a place is: under 0 outside it, or not reached yet
  float inPatch(vec4 o, vec4 x, vec2 q){ if (x.x <= 0.0) return -1.0; vec2 e = (q - o.xy) / o.zw; float d = x.w > 0.5 ? max(abs(e.x), abs(e.y)) : length(e); d += (hash2(q * 5.0) - 0.5) * (0.22 / min(o.z, o.w)); if (hash2(q * 6.0 + 9.0) > x.z) return -1.0; return min(1.0, x.x) - d; }
  vec3 patchColour(float kind, vec2 q, float d, vec3 a, vec3 b, vec3 c, float t){
    if (kind > 3.5) return mix(b, a, step(0.35, hash2(q * 7.0)));
    if (kind > 2.5) { float w = sin(q.y * 11.0 + sin(q.x * 1.7 + t * 0.5) * 1.6 + sin(q.x * 4.1) * 0.5), sh = sin(q.x * 1.1 + q.y * 0.6 + t * 0.35); vec3 m = mix(a, c, smoothstep(-0.5, 0.9, sh + 0.35 * w)); return w > 0.62 ? mix(m, b, 0.75) : m; }
    if (kind > 1.5) { float l1 = abs(fract(q.x * 0.31 + q.y * 0.52 + sin(q.y * 1.3) * 0.12) - 0.5), l2 = abs(fract(q.x * 0.47 - q.y * 0.23 + sin(q.x * 1.1) * 0.15) - 0.5), band = sin(q.x * 0.9 + q.y * 1.7); vec3 m = band > 0.35 ? mix(a, c, 0.45) : band < -0.5 ? mix(a, b, 0.5) : a; if (l1 < 0.012 || l2 < 0.009) m = c; return m; }
    if (kind > 0.5) { float n = sin(q.y * 6.2 + sin(q.x * 1.4 + t * 0.7) * 1.3 - t * 1.2) + 0.6 * sin(q.x * 2.3 - t * 0.8 + q.y * 1.9); vec3 m = n < -0.55 ? b : a; if (n > 1.12) m = c; return d < 0.045 ? mix(m, c, 0.7) : m; }
    float h = hash2(q * 5.0); return h > 0.8 ? c : h < 0.28 ? b : a; }`;
// The change comes block by block, so that it stays pixel art on the way. Green is told by its colour, a roof by its blue; what faces up takes the snow.
export function seasonal(m, grass = false) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSnow, uBloom, uFall, uPo, uPx, uPa, uPb, uPc, uPt });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
      #endif
      vW = (modelMatrix * wp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uSnow, uBloom, uFall;' + PATCH + '\nfloat hash3(vec3 p){ return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.72))) * 43758.55); }').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.6, 0.1)), h = hash3(vW * 5.0 + 0.01), up = normalize(cross(dFdx(vW), dFdy(vW))).y;
        bool green = c.g > c.r * 1.12 && c.g > c.b * 1.25, crown = green && vW.y > 0.62, blue = c.b > c.r * 1.25 && c.b > c.g * 1.1;
        if (crown && h < uBloom) c = mix(vec3(0.42, 0.08, 0.17), vec3(1.0, 0.62, 0.74), clamp(l * 4.6 + h * 0.25 - 0.08, 0.0, 1.0));
        else if (green && h < uBloom) c *= vec3(1.18, 1.1, 0.9);
        if (crown && h < uFall) c = mix(vec3(0.24, 0.035, 0.012), vec3(1.0, 0.36, 0.05), clamp(l * 4.4 + h * 0.3 - 0.1, 0.0, 1.0));
        else if (green && h < uFall) c = mix(vec3(0.2, 0.09, 0.02), vec3(0.86, 0.5, 0.1), clamp(l * 2.6 + h * 0.15, 0.0, 1.0));
        float lie = ${grass ? '0.86' : 'green ? (crown ? smoothstep(-0.2, 0.3, up) : up > 0.3 ? 1.0 : vW.y > -0.14 ? 0.8 : 0.0) : blue ? smoothstep(0.3, 0.6, up) * 0.93 : up > 0.75 && vW.y > 0.3 ? 0.9 : up > 0.75 && vW.y > -0.1 && hash3(vW * 2.3 + 7.0) > 0.72 ? 0.8 : 0.0'};
        if (hash3(vW * 6.0 + 3.0) * 0.98 < uSnow * lie) c = mix(vec3(0.52, 0.62, 0.82), vec3(0.94, 0.97, 1.0), clamp(0.45 + l * 1.6 + h * 0.2, 0.0, 1.0));
        vec2 q = vec2(vW.x - vW.z, vW.x + vW.z) * 0.70711;
        for (int i = 0; i < 2; i++) { float d = inPatch(uPo[i], uPx[i], q); if (d < 0.0) continue;
          ${grass ? 'if (uPx[i].y > 3.5) c = vW.y > 0.13 ? mix(uPa[i], uPc[i], step(0.6, h)) : uPb[i]; else discard;' : 'if (vW.y > -0.03 && vW.y < 0.14) c = patchColour(uPx[i].y, q, d, uPa[i], uPb[i], uPc[i], uPt);'} }
        diffuseColor.rgb = c; }`);
  };
  m.customProgramCacheKey = () => 'season' + grass; return m;
}

const N = 120;
export class Seasons {
  constructor(view) {
    this.view = view; const r = rng(23);
    this.bits = Array.from({ length: N }, () => ({ x: r() * 2 - 1, y: r(), v: 0.7 + r() * 0.7, ph: r() * 6.28, kind: r() }));
    this.dots = new Dots(N); view.front.add(this.dots); this.dots.position.z = 9; this.dots.visible = false;
    this.colours = { snow: ['#ffffff', '#e4eefc', '#ffffff'].map(inv), bloom: ['#ffc2d4', '#ff9ab8', '#ffe4ec'].map(inv), leaf: ['#f08a3a', '#d8552e', '#f5b84a'].map(inv) };
    this.lights = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { on: { value: 0 }, t: { value: 0 }, size: { value: new THREE.Vector2() }, a: { value: inv('#5cf0a4') }, b: { value: inv('#2f9f9a') }, c: { value: inv('#7a63c8') } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float on, t; uniform vec2 size; uniform vec3 a, b, c; varying vec2 v;
        void main(){ vec2 p = floor(v * size / 2.0) * 2.0 / size; float best = 0.0; vec3 q = a;
          for (int i = 0; i < 3; i++) { float k = float(i), base = 0.36 + k * 0.17 + 0.055 * sin(p.x * (5.0 + k) + t * 0.25 + k * 2.1) + 0.03 * sin(p.x * 13.0 - t * 0.4 + k), y = (p.y - base) / (0.2 + 0.05 * sin(p.x * 8.0 + k * 4.0 + t * 0.3));
            float rays = 0.72 + 0.28 * sin(floor(p.x * size.x / 6.0) * 1.9 + sin(t * 0.6 + k) * 2.0), f = y < 0.0 ? 0.0 : pow(max(0.0, 1.0 - y), 1.5) * smoothstep(0.0, 0.06, y) * rays * (1.0 - k * 0.22);
            if (f > best) { best = f; q = y < 0.35 ? a : y < 0.7 ? b : c; } }
          float g = floor(best * 6.0 + 0.35) / 6.0 * on; if (g < 0.02) discard; gl_FragColor = vec4(q, g * 0.72); }`, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));   // the alpha below stays: it marks the sky as flat colour
    this.lights.layers.set(1); this.lights.frustumCulled = false; this.lights.position.z = 0.4; view.sky.add(this.lights);
  }
  // w: how much of each season; lights: how much of the northern lights; still: nothing falls from the sky
  update(w, now, lights, still, calm) {
    uSnow.value = Math.min(1, w[0] + w[4]); uBloom.value = w[1]; uFall.value = w[3];
    const { W, H, k } = this.view, snow = uSnow.value, any = !still && snow + w[1] + w[3] > 0.02; this.dots.visible = any;
    if (any) {
      const share = [snow * 1, w[1] * 0.42, w[3] * 0.32], s = Math.max(1, Math.round(k));
      this.bits.forEach((b, i) => {
        const j = snow > 0.02 && b.kind < share[0] ? 0 : w[1] >= w[3] ? 1 : 2, on = b.kind < share[j], fall = j ? 0.09 : 0.13, a = calm ? b.y : (b.y + now * fall * b.v) % 1;
        const x = b.x * W * 0.56 + Math.sin(now * (j ? 1.3 : 0.7) + b.ph) * (j ? 13 : 6) * k - (j ? a * W * 0.18 : 0), C = j === 0 ? this.colours.snow : j === 1 ? this.colours.bloom : this.colours.leaf;
        this.dots.set(i, Math.round(x), Math.round(H * (0.54 - a * 1.08)), on ? (i % 3 ? 2 : 3) * s : 0, C[i % 3], 1);
      });
      this.dots.touch();
    }
    this.lights.visible = lights > 0.02; if (this.lights.visible) { const U = this.lights.material.uniforms; U.on.value = lights; U.t.value = calm ? 0 : now; this.lights.scale.set(W * 1.1, H * 1.1, 1); U.size.value.set(W * 1.1, H * 1.1); }
  }
}
