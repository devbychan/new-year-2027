// What the yard puts out for each picture of the year: a rink, a lake, a visitor. One scene at a time, named in the picture's `map`.
// The scenes themselves are in scenes/*.js; their models come from Blender (blender/scenes/*.py), in a file for each season.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { inv } from './looks.js';
import { Dots } from './sky.js';
import { ground } from './seasons.js';
import { SCENES, FILES } from './scenes/index.js';
import { ease, clamp01 } from '../timeline.js';

const H = Math.SQRT1_2, OUT = 0.22;
// places on the island as one sees them: r to the right, f toward the viewer, both from the middle; the two stand at f 2.1, the near corner is at f 6.3
export const at = (r, f, y = 0) => new THREE.Vector3((r + f) * H, y, (f - r) * H);
// comes out with a little too much, then settles
export const spring = (x) => { x = clamp01(x); return x === 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };

export class Stage {
  constructor({ view, scene, island, couple, paint, sound, warm }) {
    Object.assign(this, { view, scene, island, couple, paint, sound, warm, parts: {}, made: {}, now: null });
    // two lamps that every scene shares: a light more or less would make the browser build all materials again, and the picture stop
    this.lamps = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 5); scene.add(l); return l; });
  }

  // the models, every file on its own; a scene whose file is late or lost simply stays away
  load(step) {
    if (this.loading) return this.loading; let came = 0; const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const one = async (f) => {
      const u = `models/props-${f}.glb`;
      for (let go = 1; go < 4; go++) try { this.take(await loader.loadAsync(globalThis.__files?.[u] ?? u)); this.have = { ...this.have, [f]: true }; return; } catch (e) { if (go === 3) return console.warn(`props-${f} is not here`, e); await new Promise((r) => setTimeout(r, 600 * go)); }
    };
    this.loading = Promise.all(FILES.map((f) => one(f).then(() => step?.(++came / FILES.length)))).then(() => this.ahead());
    return this.loading;
  }
  take(gltf) { gltf.scene.updateMatrixWorld(true); const all = []; gltf.scene.traverse((o) => o.isMesh && all.push(o)); for (const m of all) { m.removeFromParent(); const g = m.geometry.clone(), q = g.attributes.position, f = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) f.set([q.getX(i), q.getY(i), q.getZ(i)], i * 3); g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.applyMatrix4(m.matrixWorld); this.parts[m.name] = g; } }

  // builds the scenes one by one behind the lanterns, and draws each of them once
  async ahead() { for (const key in SCENES) if (!this.made[key] && this.have?.[SCENES[key].file]) {
    const m = this.make(key), held = this.couple.shown; this.couple.props(key); this.warm([m.root, ...m.loose]); this.couple.props(held);
    await new Promise((r) => setTimeout(r, 16));
  } }

  // what a scene builds with
  kit(root) {
    const { view, paint, parts, couple, island, sound } = this, scene = this;
    const mesh = (g, m = paint) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
    const kit = {
      THREE, root, view, couple, island, sound, at, inv, ease, clamp01, spring,
      // a model by its name, put on the island
      part(name, to = root) { const g = parts[name]; if (!g) throw new Error(`no part ${name}`); const o = mesh(g); o.name = name; to?.add(o); return o; },
      group(to = root) { const g = new THREE.Group(); to.add(g); return g; },
      // the same model many times: places are [x, y, z, turn, size]; grow(i => 0..1) sets each one's size, sway(i => [x, z]) leans it
      // fine: thin things like grass, drawn without a line round each
      many(name, places, { to = root, fine = false } = {}) {
        const g = parts[name]; if (!g) throw new Error(`no part ${name}`); const m = new THREE.InstancedMesh(g, paint, places.length), o = new THREE.Object3D(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (fine) { m.layers.set(3); m.castShadow = false; } to.add(m);
        m.grow = (size, lean) => { places.forEach(([x, y, z, turn = 0, s = 1], i) => { const [a, b] = lean?.(i) ?? [0, 0]; o.position.set(x, y, z); o.rotation.set(a, turn, b); o.scale.setScalar(Math.max(1e-4, s * size(i))); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
        m.grow(() => 1); return m;
      },
      // square dots on the picture (drops, sparks, foam): set(i, x, y, size, colour) in art pixels from the middle, then touch(). view.toPx(v) says where a place in the world is
      dots(n, plus = false, behind = false) { const d = new Dots(n, plus); d.position.z = behind ? 0.8 : 10; (behind ? view.sky : view.front).add(d); (kit.loose ??= []).push(d); return d; },
      // a surface with a light of its own; gain over 1.3 glows
      glow(hex, gain = 1) { return new THREE.MeshBasicMaterial({ color: inv(hex).multiplyScalar(gain) }); },
      // a moving copy of a shared model part with another material
      mesh: (geometry, material) => { const o = mesh(geometry, material); root.add(o); return o; },
      hold: (who, side, o, tilt) => couple.hold(who, side, o, tilt), wear: (who, o) => couple.wear(who, o),
    };
    return kit;
  }
  make(key) {
    const def = SCENES[key]; if (!def || this.made[key] || !(this.have ?? {})[def.file]) return this.made[key];
    const root = new THREE.Group(), kit = this.kit(root); root.visible = false; this.scene.add(root); let run = null; this.couple.making = key;
    try { run = def.build?.(kit) ?? null; } catch (e) { console.error(`scene ${key}`, e); }
    const lights = []; root.traverse((o) => { if (o.isLight) { o.visible = false; lights.push(o); } });
    return (this.made[key] = { def, root, run, lights, loose: kit.loose ?? [] });
  }

  // item: the picture on show, a: seconds since it came, left: until it goes
  update(item, a, left, now, calm) {
    const key = item?.map, cur = key ? this.make(key) : null, def = key ? SCENES[key] : null;
    if (this.now && this.now !== cur) this.hide(this.now); this.now = cur;
    const out = clamp01(left / OUT), hide = cur ? [...(def.hide ?? []), ...(def.ground ? ['rim'] : [])] : []; this.island.show(hide);
    ground(cur ? [def.ground].flat().filter(Boolean) : [], calm ? 1 : a, out, calm ? 0 : now);
    if (!cur) return; cur.root.visible = true; for (const d of cur.loose) d.visible = true;
    const s = { item, a, left, now, calm, out, len: a + left, k: this.view.k, dot: Math.max(1, Math.round(this.view.k)),
      pop: (delay = 0, dur = 0.34) => (calm ? 1 : spring((a - delay) / dur)) * out, span: (from, to) => ease((a - from) / (to - from)), px: (v) => this.view.toPx(v) };
    this.couple.props(key); cur.run?.(s);
    this.lamps.forEach((l, i) => { const o = cur.lights[i]; l.intensity = o?.intensity ?? 0; if (o) { l.color.copy(o.color); l.distance = o.distance; l.decay = o.decay; o.updateWorldMatrix(true, false); l.position.setFromMatrixPosition(o.matrixWorld); } });
  }
  hide(m) { m.root.visible = false; for (const d of m.loose) d.visible = false; for (const l of this.lamps) l.intensity = 0; this.couple.props(null); this.island.rest(); }
  off() { if (this.now) { this.hide(this.now); this.now = null; } this.island.show([]); ground([], 0, 0, 0); this.couple.props(null); }
}
