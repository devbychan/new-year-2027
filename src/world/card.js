// The greeting card of the first screen: the model from blender/card.py in front of a wall of night. The wall has a hole
// behind the doors, so when they open the village is there, and then the hole grows until it is the whole picture.
import * as THREE from 'three';
import { Dots, rng } from './sky.js';
import { inv } from './looks.js';
import { SPARK, FLAT } from '../engine/pixel.js';
import { SPREAD, span, clamp01, ease } from '../timeline.js';

const TALL = 8.5, HOLE = [2.92, 3.92], GROW = 1.25;      // in units of the model
const WEAVE = 'float weave(vec2 p){ int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0)); float m[16] = float[16](0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.); return (m[x + y * 4] + 0.5) / 16.0; }';

// the colours as they were chosen, with a band of light running over the gold
function paper(kind) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, blending: THREE.NoBlending, opacity: kind }), u = m.userData = { gain: { value: 1 }, glint: { value: -9 } };
  m.onBeforeCompile = (s) => {
    s.uniforms.uGain = u.gain; s.uniforms.uGlint = u.glint;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;').replace('#include <project_vertex>', '#include <project_vertex>\nvAt = gl_Position.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt; uniform float uGain, uGlint;').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q = min(diffuseColor.rgb * uGain, vec3(0.985)); float gold = smoothstep(0.2, 0.45, q.r - q.b) * smoothstep(0.25, 0.45, q.g);
      diffuseColor.rgb = -log(1.0 - q) / 1.35 + gold * step(abs(vAt.x + vAt.y * 0.35 - uGlint), 0.07) * vec3(0.9, 0.8, 0.5);`);
  };
  return m;
}
const flatShader = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, blending: THREE.NoBlending,
  vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 v; ${WEAVE} ${frag}` });

export class Card {
  constructor(parts, view, scene) {
    // Match the model to its tap area, including the phone layout and browser bars.
    const gate = document.getElementById('gate');
    const measure = () => {
      const rect = gate.getBoundingClientRect();
      if (rect.height) this.frame = { height: rect.height, center: rect.top + rect.height / 2 };
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(gate);
    observer.observe(gate.parentElement);
    this.view = view; this.root = new THREE.Group(); scene.add(this.root);
    this.body = new THREE.Group(); this.root.add(this.body); this.mats = [];
    const piece = (name, x = 0, y = 0, z = 0, of = this.body) => { const g = new THREE.Group(), m = parts[name].clone(); m.material = paper(name === 'card_lantern' ? SPARK : FLAT); this.mats.push(m.material.userData); m.layers.set(2); g.add(m); g.position.set(x, y, z); of.add(g); g.gain = m.material.userData.gain; return g; };
    piece('card_frame'); this.doors = [piece('card_left', -2.75), piece('card_right', 2.75)];
    this.seal = piece('card_seal', 0, 0.15, 0.62); this.seal.scale.setScalar(0.9); piece('card_tassel', 0, -1.28, 0.3, this.seal);
    this.lanterns = [piece('card_lantern', -3.5, 3.95, 0.75), piece('card_lantern', 3.5, 3.95, 0.75)];

    // the wall: four sheets round the hole, in even bands of night with a glow behind the card
    this.wallU = { mid: { value: new THREE.Vector2() }, r: { value: 1 }, hh: { value: 1 }, a: { value: inv('#18235a') }, b: { value: inv('#3a3480') }, c: { value: inv('#8a4a90') } };
    this.wallM = flatShader(`uniform vec2 mid; uniform float r, hh; uniform vec3 a, b, c; void main(){ float t = weave(gl_FragCoord.xy), y = (floor((v.y / hh * 0.5 + 0.5) * 9.0 + t) ) / 9.0; vec3 q = mix(b, a, clamp(y * 1.5, 0.0, 1.0));
      float g = 1.0 - length((v - mid) * vec2(1.15, 0.9)) / r; q = mix(q, c, 0.75 * clamp(floor(g * 6.0 + t) / 6.0, 0.0, 1.0)); gl_FragColor = vec4(q, ${FLAT.toFixed(1)}); }`, this.wallU);
    this.wall = [0, 1, 2, 3].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, this.wallM); m.frustumCulled = false; m.layers.set(2); this.root.add(m); return m; });

    // light from inside, going out grain by grain
    this.lightU = { on: { value: 0 }, turn: { value: 0 }, size: { value: 1 }, a: { value: inv('#fff6d8') }, b: { value: inv('#ffc860') }, c: { value: inv('#ff8a6a') } };
    this.light = new THREE.Mesh(new THREE.PlaneGeometry(6, 8), flatShader(`uniform float on, turn, size; uniform vec3 a, b, c; void main(){ float t = weave(gl_FragCoord.xy), d = length(v) / 4.6; if (on < t + d * 0.25) discard;
      float ray = step(0.5, fract((atan(v.y, v.x) + turn) * 2.5465)); vec3 q = mix(a, b, clamp(floor(d * 5.0 + t) / 5.0, 0.0, 1.0)); q = mix(q, c, clamp(floor((d - 0.55) * 6.0 + t) / 4.0, 0.0, 0.8)); gl_FragColor = vec4(mix(q, a, ray * 0.45), ${SPARK.toFixed(1)}); }`, this.lightU));
    this.light.layers.set(2); this.light.position.z = -0.1; this.body.add(this.light);
    // the seal's shadow on the doors, woven
    this.shade = new THREE.Mesh(new THREE.CircleGeometry(1.36, 32), flatShader('uniform vec3 a; void main(){ if (weave(gl_FragCoord.xy) > 0.55) discard; gl_FragColor = vec4(a, 0.0); }', { a: { value: inv('#4a1230') } }));
    this.shade.layers.set(2); this.shade.position.set(0.16, -0.06, 0.6); this.body.add(this.shade);

    const r = rng(41); this.stars = Array.from({ length: 46 }, () => [r() * 2 - 1, r() * 2 - 1, r(), r()]); this.starDots = new Dots(46, true); this.root.add(this.starDots); this.starDots.position.z = -125;
    this.bits = Array.from({ length: 90 }, () => [r() * 6.283, r(), r(), r()]); this.bitDots = new Dots(90, false, SPARK); this.root.add(this.bitDots); this.bitDots.position.z = 260;
    this.c = ['#ffe7a3', '#ffffff', '#ff9ab8', '#ffc94e', '#ff5a5a'].map(inv);
  }

  // open: seconds since the tap, 0 while the card waits
  update(on, open, now, calm) {
    this.root.visible = on && open < SPREAD + GROW; if (!this.root.visible) return;
    const { view, root, body } = this, { W, H, s } = view, hw = W / 2, hh = H / 2, time = calm ? 0 : now;
    root.quaternion.copy(view.camera.quaternion); root.position.copy(view.camera.position).addScaledVector(view.dir, -22); root.scale.setScalar(view.u);
    const tall = this.frame.height / s, unit = tall / TALL, y0 = Math.round(hh - this.frame.center / s);
    const full = Math.max(hw / (HOLE[0] * unit), (hh + Math.abs(y0)) / (HOLE[1] * unit)) * 1.2, k = 1 + (full - 1) * span(open, SPREAD, SPREAD + GROW);
    body.scale.setScalar(unit * k);
    body.position.set(0, y0, 0);

    const swing = open > 0 ? 1 - (1 - clamp01((open - 0.3) / 1.25)) ** 3 : 0, burst = clamp01(open / 0.42);
    this.doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * swing * 2.2; d.gain.value = 1 - 0.35 * Math.sin(Math.min(1, swing) * Math.PI); });
    const pop = burst < 0.6 ? 1 + burst * 0.5 : Math.max(0.001, 1.3 * (1 - (burst - 0.6) / 0.4));
    this.seal.scale.setScalar(0.9 * pop); this.seal.position.z = 0.62 + burst * 1.2; this.seal.rotation.z = open > 0 ? burst * 0.9 : 0; this.seal.visible = burst < 1; this.shade.visible = open <= 0;
    this.lanterns.forEach((l) => { l.scale.setScalar(Math.max(0.001, 1 - burst)); l.visible = burst < 1; });
    for (const m of this.mats) m.glint.value = open * 0.55 - 1.4;
    this.lightU.on.value = open > 0.2 ? 1.3 * (1 - span(open, 0.95, 1.75)) : 0; this.lightU.turn.value = time * 0.5; this.light.visible = open > 0.2 && open < 1.75;

    const a = HOLE[0] * unit * k, b = HOLE[1] * unit * k, y = body.position.y, L = -hw - 4, R = hw + 4, B = -hh - 4, T = hh + 4;
    [[L, y + b, R, Math.max(T, y + b)], [L, Math.min(B, y - b), R, y - b], [Math.min(L, -a), y - b, -a, y + b], [a, y - b, Math.max(R, a), y + b]].forEach(([x0, y0_, x1, y1], i) => { const p = this.wall[i].geometry.attributes.position; p.array.set([x0, y0_, -130, x1, y0_, -130, x1, y1, -130, x0, y1, -130]); p.needsUpdate = true; });
    this.wallU.mid.value.set(0, y0); this.wallU.r.value = tall * 0.92; this.wallU.hh.value = hh;
    const px = Math.max(1, Math.round(view.k));
    this.stars.forEach(([x, z, c, d], i) => { const X = x * hw, Y = z * hh, out = Math.abs(X) > a || Math.abs(Y - y) > b, f = Math.sin(time * (0.6 + c) + d * 9); this.starDots.set(i, Math.round(X), Math.round(Y), out && f > -0.8 ? (c > 0.7 ? 3 : c > 0.35 ? 2 : 1) * px : 0, this.c[i % 5 === 0 ? 0 : 1], 1); });
    this.starDots.touch();
    this.bits.forEach(([dir, v, c, d], i) => { const q = (open - 0.12 - d * 0.55) / (1.1 + c * 0.7), go = 1 - (1 - clamp01(q)) ** 3, far = tall * (0.25 + v * 0.55); this.bitDots.set(i, Math.round(Math.cos(dir) * far * go), Math.round(y0 + Math.sin(dir) * far * 1.15 * go - q * q * tall * 0.12), open > 0 && q > 0 && q < 1 ? Math.max(1, Math.round((2 + c * 4) * (1 - ease(q) * 0.6))) * px : 0, this.c[i % 5], 1.3); });
    this.bitDots.touch();
  }
}
