// Adapted from Pixel Art Lightning Farm (https://github.com/iamtechartist/pixel-art-lightning-farm),
// Copyright (c) 2026 Techartist, MIT License: see CREDITS.md. Changed here: two palettes that dissolve into
// each other (night to dawn to day); palette matching by eye-weighted distance from a table, mixing only close colours;
// coloured outlines and lit corners; sky and sparks left as flat colours; normals taken from the faces.
//
// The pixel-art picture: the scene is drawn small, outlined from depth and normals, given a low-res glow,
// then every pixel is snapped to the concept's palette with an ordered dither. The canvas itself is the
// small picture; CSS scales it up by a whole number.
import * as THREE from 'three';

const VS = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// The alpha of the small picture says what a pixel is, for the passes that follow:
//   1    solid: snapped to the palette, takes and gives glow      0.6  a person: snapped, never dithered, hardly any glow
//   0.3  drawn flat, and glows (sparks)                   0    drawn flat (sky, stars, clouds, petals)
export const PERSON = 0.6, SPARK = 0.3, FLAT = 0;

const OUTLINE_FS = /* glsl */`
uniform sampler2D tColor, tDepth, tNormal;
uniform vec2 uTexel; uniform float uRange, uEdge;
varying vec2 vUv;
float ld(vec2 uv){ return texture2D(tDepth, uv).r * uRange; }
void main(){
  vec4 s = texture2D(tColor, vUv); vec3 c = s.rgb; float a = s.a;
  float d = ld(vUv);
  vec3 n = texture2D(tNormal, vUv).xyz * 2.0 - 1.0;
  // the line goes on the far side of an edge, so thin things keep their own colour; it is a dark shade of the thing in front
  float de = 0.0, dark = 0.0, light = 0.0; vec4 near = s;
  for (int i = 0; i < 4; i++) {
    vec2 o = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0);
    vec2 uv = vUv + o * uTexel; float dn = ld(uv), diff = d - dn;
    if (diff > de) { de = diff; near = texture2D(tColor, uv); }
    if (abs(diff) < 0.3) {
      vec3 m = texture2D(tNormal, uv).xyz * 2.0 - 1.0; float turn = 1.0 - dot(n, m), out1 = dot(m.xy - n.xy, o);
      // an outer corner catches the light on its upper side, an inner corner is a dark line
      if (turn > 0.3 && out1 > 0.0 && n.y > m.y + 0.12) light = 1.0;
      if (turn > 0.4 && out1 < 0.0 && i < 3 && i != 0) dark = 1.0;
    }
  }
  float sil = step(0.36, de), lum = max(near.r, max(near.g, near.b)), keep = 1.0 - smoothstep(1.2, 2.4, max(c.r, max(c.g, c.b)));
  vec3 col = c;
  if (a > 0.45) { col = mix(col, col * vec3(0.5, 0.46, 0.62), dark * keep); col = mix(col, col * 1.32 + 0.012, light * (1.0 - dark) * uEdge * keep); }
  if (sil > 0.5 && near.a > 0.45) { col = near.rgb * vec3(0.26, 0.2, 0.34) * min(1.0, 0.9 / max(lum, 0.3)); a = near.a; }
  gl_FragColor = vec4(col, a);
  gl_FragDepth = texture2D(tDepth, vUv).r;
}`;

const BRIGHT_FS = /* glsl */`
uniform sampler2D tColor; varying vec2 vUv;
void main(){
  vec4 s = texture2D(tColor, vUv); vec3 c = s.rgb;
  float m = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c * smoothstep(0.75, 1.7, m) * (s.a < 0.15 || (s.a > 0.45 && s.a < 0.8) ? 0.0 : 1.0), 1.0);
}`;

const BLUR_FS = /* glsl */`
uniform sampler2D tColor; uniform vec2 uDir; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tColor, vUv).rgb * 0.227;
  c += (texture2D(tColor, vUv + uDir * 1.385).rgb + texture2D(tColor, vUv - uDir * 1.385).rgb) * 0.316;
  c += (texture2D(tColor, vUv + uDir * 3.231).rgb + texture2D(tColor, vUv - uDir * 3.231).rgb) * 0.0703;
  gl_FragColor = vec4(c, 1.0);
}`;

const FINAL_FS = /* glsl */`
uniform sampler2D tColor, tBloom;
uniform highp sampler3D uOneA, uTwoA, uOneB, uTwoB;
uniform float uMix, uBloom, uExposure, uDither, uRaw, uSat;
varying vec2 vUv;
float bayer(vec2 p){
  int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0));
  float m[16] = float[16](0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.);
  return (m[x + y * 4] + 0.5) / 16.0;
}
vec3 tone(vec3 c){ return pow(1.0 - exp(-c * uExposure), vec3(1.0 / 2.2)); }
void main(){
  vec4 s = texture2D(tColor, vUv); vec3 g = texture2D(tBloom, vUv).rgb * uBloom;
  float th = bayer(gl_FragCoord.xy); bool flat1 = s.a < 0.45, person = s.a > 0.45 && s.a < 0.8;
  if (uRaw > 2.5) { gl_FragColor = vec4(person ? 1.0 : 0.0, flat1 ? 0.0 : 1.0, 0.0, 1.0); return; }
  if (flat1) {                                          // the colour as it was chosen; glow falls on it in even steps
    float m = max(g.r, max(g.g, g.b)), q = floor(m * 9.0 + th * 0.8) / 9.0;
    gl_FragColor = vec4(tone(s.rgb + g * (q / (m + 1e-4))), 1.0); return;
  }
  vec3 c = tone(s.rgb + g * (person ? 0.12 : 1.0));
  c = clamp(mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, uSat), 0.0, 1.0);
  if (uRaw > 0.5) { gl_FragColor = vec4(c, 1.0); return; }
  // the change of palette is itself dithered, on a shifted grid so it does not fight the colour dither
  bool second = uMix > 0.0 && bayer(gl_FragCoord.yx + vec2(1.0, 2.0)) < uMix;
  vec4 one = second ? texture(uOneB, c) : texture(uOneA, c);
  vec3 two = second ? texture(uTwoB, c).rgb : texture(uTwoA, c).rgb;
  gl_FragColor = vec4(!person && th < one.a * uDither ? two : one.rgb, 1.0);
}`;

// For every colour there can be, worked out once: the palette colour nearest to it, the one to mix in, and how much.
// Only close neighbours are mixed, and only when that really comes nearer: far-apart pairs are what make dither look like dirt.
const N = 48, NEAR = 0.065;
const toLab = (r, g, b) => {
  const f = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), R = f(r), G = f(g), B = f(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.25 * (1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s), 1.25 * (0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s)];
};
function tables(palette) {
  const rgb = palette.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))), lab = rgb.map((c) => toLab(c[0] / 255, c[1] / 255, c[2] / 255)), n = lab.length;
  const by = lab.map((a, i) => lab.map((b, k) => [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), k]).filter(([d, k]) => k !== i && d < NEAR).map((x) => x[1]));
  const L = Float64Array.from(lab.flat()), one = new Uint8Array(N ** 3 * 4), two = new Uint8Array(N ** 3 * 4);
  let at = 0;
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++, at += 4) {
    const [x, y, z] = toLab((r + 0.5) / N, (g + 0.5) / N, (b + 0.5) / N);
    let best = 1e9, i = 0; for (let k = 0; k < n; k++) { const u = x - L[k * 3], v = y - L[k * 3 + 1], w = z - L[k * 3 + 2], d = u * u + v * v + w * w; if (d < best) { best = d; i = k; } }
    let mix = 0, other = i, err = best * 0.62;
    if (best > 1.2e-4) for (const k of by[i]) {
      const p = i * 3, q = k * 3, u = L[q] - L[p], v = L[q + 1] - L[p + 1], w = L[q + 2] - L[p + 2], len = u * u + v * v + w * w;
      const t = Math.min(0.5, ((x - L[p]) * u + (y - L[p + 1]) * v + (z - L[p + 2]) * w) / len); if (t < 0.14) continue;
      const e = (x - L[p] - t * u) ** 2 + (y - L[p + 1] - t * v) ** 2 + (z - L[p + 2] - t * w) ** 2; if (e < err) { err = e; mix = t; other = k; }
    }
    one.set(rgb[i], at); one[at + 3] = Math.round(mix * 255); two.set(rgb[other], at); two[at + 3] = 255;
  }
  return [one, two].map((d) => { const t = new THREE.Data3DTexture(d, N, N, N); t.minFilter = t.magFilter = THREE.NearestFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; });
}

export class PixelPipeline {
  constructor(renderer, palettes) {
    this.r = renderer;
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.quad = new THREE.Mesh(tri, null);
    this.quad.frustumCulled = false;
    this.qs = new THREE.Scene();
    this.qs.add(this.quad);
    this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.normalMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide, flatShading: true });
    // layer 2 = scanned props: their surface is too busy for crease lines, so they go into the normal pass flat
    this.flatMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.5, 0.5, 1.0, THREE.LinearSRGBColorSpace), side: THREE.DoubleSide });
    const sm = (fs, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, ...extra });
    this.outline = sm(OUTLINE_FS, { tColor: { value: null }, tDepth: { value: null }, tNormal: { value: null }, uTexel: { value: new THREE.Vector2() }, uRange: { value: 100 }, uEdge: { value: 1 } },
      { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth });
    this.bright = sm(BRIGHT_FS, { tColor: { value: null } });
    this.blur = sm(BLUR_FS, { tColor: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.lists = palettes; this.palettes = {};
    const [one, two] = this.palette(Object.keys(palettes)[0]);
    this.final = sm(FINAL_FS, {
      tColor: { value: null }, tBloom: { value: null }, uOneA: { value: one }, uTwoA: { value: two }, uOneB: { value: one }, uTwoB: { value: two }, uMix: { value: 0 }, uBloom: { value: 0.55 }, uExposure: { value: 1.35 },
      uDither: { value: 1.0 }, uRaw: { value: 0 }, uSat: { value: 1.25 },
    });
    this.bg = new THREE.Color(0x0b0a23);
    this.setSize(8, 8);
  }

  palette(name) { return (this.palettes[name] ??= tables(this.lists[name])); }
  // works a palette out and hands it to the graphics chip ahead of its first use
  prepare(name) { for (const t of this.palette(name)) this.r.initTexture(t); }
  // draws something once with every part of it on show, so that its shaders and models are there when it is needed. Lights stay as they are: another number of them means other shaders
  warm(roots, scene, camera) {
    const was = []; for (const root of roots) root.traverse((o) => { if (o.isLight) return; was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    try { this.render(scene, camera); } finally { for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } }
  }
  usePalettes(a, b, mix) {
    const u = this.final.uniforms, [p, q] = [this.palette(a), this.palette(b)];
    u.uOneA.value = p[0]; u.uTwoA.value = p[1]; u.uOneB.value = q[0]; u.uTwoB.value = q[1]; u.uMix.value = mix;
  }

  setSize(w, h) {
    this.w = w; this.h = h;
    for (const k of ['rtScene', 'rtNormal', 'rtComp', 'rtB1', 'rtB2']) this[k]?.dispose();
    const mk = (W, H, depth, filter) => {
      const o = { type: THREE.HalfFloatType, minFilter: filter, magFilter: filter, depthBuffer: depth, generateMipmaps: false };
      if (depth) o.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
      return new THREE.WebGLRenderTarget(W, H, o);
    };
    this.rtScene = mk(w, h, true, THREE.NearestFilter);
    this.rtNormal = mk(w, h, true, THREE.NearestFilter);
    this.rtComp = mk(w, h, true, THREE.NearestFilter);
    const bw = Math.ceil(w / 2), bh = Math.ceil(h / 2);
    this.rtB1 = mk(bw, bh, false, THREE.LinearFilter);
    this.rtB2 = mk(bw, bh, false, THREE.LinearFilter);
    this.outline.uniforms.uTexel.value.set(1 / w, 1 / h);
  }

  pass(mat, target) {
    this.quad.material = mat;
    this.r.setRenderTarget(target);
    this.r.render(this.qs, this.qc);
  }

  render(scene, camera) {
    const r = this.r;
    r.shadowMap.needsUpdate = true;          // once a frame, in the solids pass; the later passes reuse it
    // 1. solids, lit
    camera.layers.set(0); camera.layers.enable(2);
    r.setRenderTarget(this.rtScene);
    r.setClearColor(this.bg, 1);
    r.clear();
    r.render(scene, camera);
    // 2. their normals
    const bgWas = scene.background;
    camera.layers.set(0);
    scene.overrideMaterial = this.normalMat;
    r.setRenderTarget(this.rtNormal);
    r.setClearColor(0x8080ff, 1);
    r.clear();
    r.render(scene, camera);
    camera.layers.set(2);
    scene.overrideMaterial = this.flatMat;
    r.render(scene, camera);
    scene.overrideMaterial = null;
    scene.background = bgWas;
    // 3. outlines; depth carried across so effects can hide behind things
    const o = this.outline.uniforms;
    o.tColor.value = this.rtScene.texture; o.tDepth.value = this.rtScene.depthTexture; o.tNormal.value = this.rtNormal.texture;
    o.uRange.value = camera.far - camera.near;
    r.setRenderTarget(this.rtComp);
    r.clear();
    this.pass(this.outline, this.rtComp);
    // 4. grass (layer 3: lit, but a line round every blade would turn it black), then effects (bolts, rain, sparks)
    r.setRenderTarget(this.rtComp);
    camera.layers.set(3);
    r.render(scene, camera);
    camera.layers.set(1);
    r.render(scene, camera);
    camera.layers.set(0);
    // 5. glow
    this.bright.uniforms.tColor.value = this.rtComp.texture;
    this.pass(this.bright, this.rtB1);
    const tx = 1 / this.rtB1.width, ty = 1 / this.rtB1.height;
    for (const k of [1, 1.7]) {
      this.blur.uniforms.tColor.value = this.rtB1.texture; this.blur.uniforms.uDir.value.set(tx * k, 0);
      this.pass(this.blur, this.rtB2);
      this.blur.uniforms.tColor.value = this.rtB2.texture; this.blur.uniforms.uDir.value.set(0, ty * k);
      this.pass(this.blur, this.rtB1);
    }
    // 6. palette
    this.final.uniforms.tColor.value = this.rtComp.texture;
    this.final.uniforms.tBloom.value = this.rtB1.texture;
    this.pass(this.final, null);
  }
}
