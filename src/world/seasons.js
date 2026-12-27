// The same yard through the year: snow, blossom, red leaves; what falls from the sky; the northern lights; a visitor in May.
import * as THREE from 'three';
import { inv } from './looks.js';
import { Dots, rng } from './sky.js';

const uSnow = { value: 0 }, uBloom = { value: 0 }, uFall = { value: 0 };
// The change comes block by block, so that it stays pixel art on the way. Green is told by its colour, a roof by its blue; what faces up takes the snow.
export function seasonal(m, grass = false) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSnow, uBloom, uFall });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
      #endif
      vW = (modelMatrix * wp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uSnow, uBloom, uFall;\nfloat hash3(vec3 p){ return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.72))) * 43758.55); }').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.6, 0.1)), h = hash3(vW * 5.0 + 0.01), up = normalize(cross(dFdx(vW), dFdy(vW))).y;
        bool green = c.g > c.r * 1.12 && c.g > c.b * 1.25, crown = green && vW.y > 0.62, blue = c.b > c.r * 1.25 && c.b > c.g * 1.1;
        if (crown && h < uBloom) c = mix(vec3(0.42, 0.08, 0.17), vec3(1.0, 0.62, 0.74), clamp(l * 4.6 + h * 0.25 - 0.08, 0.0, 1.0));
        else if (green && h < uBloom) c *= vec3(1.18, 1.1, 0.9);
        if (crown && h < uFall) c = mix(vec3(0.24, 0.035, 0.012), vec3(1.0, 0.36, 0.05), clamp(l * 4.4 + h * 0.3 - 0.1, 0.0, 1.0));
        else if (green && h < uFall) c = mix(vec3(0.2, 0.09, 0.02), vec3(0.86, 0.5, 0.1), clamp(l * 2.6 + h * 0.15, 0.0, 1.0));
        float lie = ${grass ? '0.86' : 'green ? (crown ? smoothstep(-0.2, 0.3, up) : up > 0.3 ? 1.0 : vW.y > -0.14 ? 0.8 : 0.0) : blue ? smoothstep(0.3, 0.6, up) * 0.93 : up > 0.75 && vW.y > 0.3 ? 0.9 : up > 0.75 && vW.y > -0.1 && hash3(vW * 2.3 + 7.0) > 0.72 ? 0.8 : 0.0'};
        if (hash3(vW * 6.0 + 3.0) * 0.98 < uSnow * lie) c = mix(vec3(0.52, 0.62, 0.82), vec3(0.94, 0.97, 1.0), clamp(0.45 + l * 1.6 + h * 0.2, 0.0, 1.0));
        diffuseColor.rgb = c; }`);
  };
  m.customProgramCacheKey = () => 'season' + grass; return m;
}

const N = 120;
export class Seasons {
  constructor(view, scene) {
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
    this.roo = kangaroo(); scene.add(this.roo.root);
  }
  // w: how much of each season; roo: 0 to 1, how far the visitor has come
  update(w, now, roo, calm) {
    uSnow.value = Math.min(1, w[0] + w[4]); uBloom.value = w[1]; uFall.value = w[3];
    const { W, H, k } = this.view, snow = uSnow.value, any = snow + w[1] + w[3] > 0.02; this.dots.visible = any;
    if (any) {
      const share = [snow * 1, w[1] * 0.42, w[3] * 0.32], s = Math.max(1, Math.round(k));
      this.bits.forEach((b, i) => {
        const j = snow > 0.02 && b.kind < share[0] ? 0 : w[1] >= w[3] ? 1 : 2, on = b.kind < share[j], fall = j ? 0.09 : 0.13, a = calm ? b.y : (b.y + now * fall * b.v) % 1;
        const x = b.x * W * 0.56 + Math.sin(now * (j ? 1.3 : 0.7) + b.ph) * (j ? 13 : 6) * k - (j ? a * W * 0.18 : 0), C = j === 0 ? this.colours.snow : j === 1 ? this.colours.bloom : this.colours.leaf;
        this.dots.set(i, Math.round(x), Math.round(H * (0.54 - a * 1.08)), on ? (i % 3 ? 2 : 3) * s : 0, C[i % 3], 1);
      });
      this.dots.touch();
    }
    this.lights.visible = w[4] > 0.02; if (this.lights.visible) { const U = this.lights.material.uniforms; U.on.value = w[4]; U.t.value = calm ? 0 : now; this.lights.scale.set(W * 1.1, H * 1.1, 1); U.size.value.set(W * 1.1, H * 1.1); }
    this.roo.update(roo, now);
  }
}

function kangaroo() {
  const root = new THREE.Group(), body = new THREE.Group(), mat = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), F = mat(0xa8713f), L = mat(0xdcb487), D = mat(0x3a2418);
  const add = (parent, m, x, y, z, rx, ry, rz, r1, r2, h, n = 6, sz = 1) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.z = sz; o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  root.add(body);                                                             // looks along +x
  add(body, F, 0, 0.62, 0, 0, 0, -0.32, 0.17, 0.3, 0.62); add(body, L, 0.1, 0.6, 0, 0, 0, -0.32, 0.11, 0.22, 0.5); add(body, F, 0.17, 0.98, 0, 0, 0, -0.35, 0.1, 0.16, 0.26);
  const head = new THREE.Group(); head.position.set(0.24, 1.14, 0); body.add(head);
  add(head, F, 0.02, 0.02, 0, 0, 0, -1.25, 0.08, 0.13, 0.26); add(head, L, 0.17, -0.03, 0, 0, 0, -1.35, 0.055, 0.075, 0.12); add(head, D, 0.235, -0.035, 0, 0, 0, -1.35, 0.035, 0.045, 0.03);
  for (const s of [1, -1]) { add(head, F, -0.07, 0.21, s * 0.075, s * 0.28, 0, 0.1, 0.012, 0.055, 0.25, 4, 0.7); add(head, D, 0.075, 0.055, s * 0.105, 0, 0, 0, 0.02, 0.02, 0.04, 4); add(body, F, 0.25, 0.76, s * 0.13, 0, 0, 0.55, 0.04, 0.03, 0.28, 5); add(body, F, -0.02, 0.36, s * 0.2, 0, 0, 0.35, 0.15, 0.1, 0.4); add(body, D, 0.12, 0.05, s * 0.2, 0, 0, 1.57, 0.045, 0.055, 0.5, 5); }
  const tail = new THREE.Group(); tail.position.set(-0.2, 0.42, 0); body.add(tail); add(tail, F, -0.2, -0.1, 0, 0, 0, -1.1, 0.13, 0.08, 0.46); add(tail, F, -0.56, -0.29, 0, 0, 0, -1.38, 0.08, 0.035, 0.42);
  root.visible = false;
  return { root, update(way, now) {
    const back = way < 0, k = Math.abs(way); root.visible = k > 0.001; if (!root.visible) return; const hops = k * 3, inAir = k < 1 ? Math.abs(Math.sin(hops * Math.PI)) : 0, still = k >= 1;
    root.position.set(-0.7 + k * 2.45, 0.02 + inAir * 0.7, 4.1); root.scale.setScalar(1.55 * Math.min(1, k * 6)); root.rotation.y = still ? -0.35 : back ? Math.PI : 0;
    body.rotation.z = inAir * -0.12; head.rotation.y = still ? Math.sin(now * 1.7) * 0.4 : 0; tail.rotation.z = inAir * 0.5;
  } };
}
