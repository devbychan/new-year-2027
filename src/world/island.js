// The island from Blender, its lamps, grass, chimney smoke and the red sheep.
import * as THREE from 'three';
import { inv } from './looks.js';
import { Dots, rng } from './sky.js';
import { seasonal } from './seasons.js';
import { T, ease, clamp01 } from '../timeline.js';

const LAMPS = [[-0.35, 1.95, 3.5], [3.5, 1.95, -0.35]];
export const MORTARS = [0, 1, 2, 3].map((i) => new THREE.Vector3(4.0, 0.98, 1.72 - i * 0.42));

export class Island {
  constructor(parts, scene, view) {
    this.view = view;
    this.paper = new THREE.MeshBasicMaterial(); this.red = new THREE.MeshBasicMaterial(); this.blue = new THREE.MeshBasicMaterial();
    parts.paper.material = this.paper; parts.lamp_red.material = this.red; parts.lamp_blue.material = this.blue;
    for (const n of ['paper', 'lamp_red', 'lamp_blue']) parts[n].castShadow = false;
    parts.island.material = seasonal(parts.island.material.clone());
    scene.add(parts.island, parts.paper, parts.lamp_red, parts.lamp_blue);

    this.lamps = LAMPS.map(([x, y, z]) => { const l = new THREE.PointLight(0xffa04c, 0, 5.5); l.position.set(x + 0.35, y + 0.1, z + 0.35); scene.add(l); return l; });
    this.door = new THREE.PointLight(0xffb45c, 0, 5); this.door.position.set(-1.2, 1.3, -0.15); scene.add(this.door);

    const r = rng(5), g = new THREE.ConeGeometry(0.045, 0.34, 3); g.translate(0, 0.17, 0);
    const n = 1750, m = new THREE.InstancedMesh(g, seasonal(new THREE.MeshLambertMaterial({ flatShading: true }), true), n), o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < n;) {
      const x = r() * 8.9 - 4.45, z = r() * 8.9 - 4.45;
      const yard = Math.hypot(x * 0.92, z - 1.2) + 0.28 * Math.sin(x * 3.1 + z) + 0.2 * Math.sin(z * 4.3 - x) < 3.2, house = Math.abs(x + 1.5) < 2.6 && Math.abs(z + 2.55) < 1.75, stand = Math.abs(x - 2.75) < 1.05 && Math.abs(z + 2.95) < 0.9 || Math.abs(x - 4) < 0.3 && Math.abs(z - 1.09) < 1;
      if (yard ? r() > 0.012 || Math.abs(x + z - 3) < 1.8 && Math.abs(x - z) < 3 : house || stand) continue;
      o.position.set(x, 0, z); o.rotation.set(r() * 0.7 - 0.35, r() * 6, r() * 0.7 - 0.35); o.scale.setScalar(0.6 + r() * 0.75); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set([0x7fb04c, 0x9cc85a, 0x5c9444, 0xb8d470][i % 4])); i++;
    }
    m.layers.set(3); m.receiveShadow = true; scene.add(m);                    // layer 3: no outline round every blade

    // small flowers here and there in the grass
    const fg = new THREE.OctahedronGeometry(0.07, 0); fg.translate(0, 0.3, 0); const fl = new THREE.InstancedMesh(fg, seasonal(new THREE.MeshLambertMaterial({ flatShading: true }), true), 54);
    for (let i = 0; i < 54;) { const x = r() * 8.7 - 4.35, z = r() * 8.7 - 4.35; if (Math.hypot(x * 0.92, z - 1.2) < 3.45 || (Math.abs(x + 1.5) < 2.8 && Math.abs(z + 2.55) < 1.9) || (Math.abs(x - 2.75) < 1.15 && Math.abs(z + 2.95) < 1)) continue; o.position.set(x, 0, z); o.rotation.set(0, r() * 3, 0); o.scale.setScalar(0.8 + r() * 0.5); o.updateMatrix(); fl.setMatrixAt(i, o.matrix); fl.setColorAt(i, c.set([0xffffff, 0xffd45e, 0xff9ab8][i % 3])); i++; }
    fl.layers.set(3); scene.add(fl);

    this.sheep = new THREE.Group(); this.sheep.position.set(-0.75, 0.04, 2.75); this.sheep.rotation.y = -0.25; this.sheep.scale.setScalar(0.95);
    this.sheepBody = new THREE.Group(); this.sheepHead = new THREE.Group(); this.sheepHead.position.set(0.52, 0.64, 0);
    this.sheepHead.add(parts.s_head, parts.s_eyes_open, parts.s_eyes_closed); this.sheepBody.add(parts.s_body, this.sheepHead); this.sheep.add(this.sheepBody, parts.s_legs); scene.add(this.sheep);
    Object.assign(this, { legs: parts.s_legs, sOpen: parts.s_eyes_open, sShut: parts.s_eyes_closed });

    this.smoke = new Dots(14, 2); view.sky.add(this.smoke); this.smoke.position.z = 7; this.stack = new THREE.Vector3(1.05, 1.65, -4.1);
    this.smokeC = [inv('#8a86d8'), inv('#ffffff')]; this.p = new THREE.Vector3(); this.tint = new THREE.Color();
  }

  update(t, phase, pt, now, look, party) {
    this.paper.color.copy(look.paper); this.red.color.copy(look.red); this.blue.color.copy(look.blue);
    const flick = 1 + Math.sin(now * 7.3) * 0.04 + Math.sin(now * 3.1) * 0.04;
    for (const l of this.lamps) l.intensity = 15 * look.lamp * flick;
    this.door.intensity = 16 * look.lamp;

    // asleep until the first burst; bows along in the morning; bounces to the music
    const nap = 1 - ease((t - T.fire - 0.2) / 0.4), bow = phase === 'film' ? ease((t - T.bow - 2) / 0.8) * (1 - ease((t - T.bow - 4.2) / 0.8)) : 0;
    const joy = phase === 'dance' ? 1 : t > T.fire && t < 23 ? 0.7 : 0, hop = joy * Math.abs(Math.sin((phase === 'dance' ? pt * 2.2 : t * 1.6) * Math.PI)) * 0.22;
    this.sheep.position.y = 0.04 + hop; this.legs.scale.y = 1 - nap * 0.85; this.sheepBody.position.y = -0.22 * nap + (nap ? Math.sin(now * 1.8) * 0.012 * nap : 0);
    this.sheepBody.rotation.z = -bow * 0.32; this.sheepHead.rotation.z = -bow * 0.6 - nap * 0.35 + joy * Math.sin(now * 8) * 0.12;
    const shut = nap > 0.5 || bow > 0.4 || (now % 4.3) < 0.12; this.sOpen.visible = !shut; this.sShut.visible = shut;

    const [sx, sy] = this.view.toPx(this.p.copy(this.stack)), k = 1 / this.view.u / 25, c = this.tint.copy(look.cloud[1]).lerp(look.cloud[2], 0.5);
    for (let i = 0; i < 14; i++) { const a = ((now * 0.22 + i / 14) % 1), sz = Math.round((1 + a * 5) * Math.min(1.4, k)); this.smoke.set(i, sx + (Math.sin(a * 5 + i) * 4 + a * 16) * k, sy + a * 46 * k, a > 0.72 && i % 2 ? 0 : sz, c); }
    this.smoke.touch();
  }
}

// notes that rain down during the dance
export class Money {
  constructor(parts, scene) {
    this.sets = [parts.bill_green, parts.bill_gold].map((b, s) => { const m = new THREE.InstancedMesh(b.geometry, b.material, 26); m.userData = { base: b.matrix.clone(), s }; b.updateMatrix(); m.userData.base.copy(b.matrix); m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
    const r = rng(17); this.r = Array.from({ length: 52 }, () => [r(), r(), r(), r()]); this.o = new THREE.Object3D(); this.m = new THREE.Matrix4();
  }
  update(on, pt, view) {
    for (const set of this.sets) {
      set.visible = on > 0; if (!set.visible) continue;
      for (let i = 0; i < 26; i++) {
        const [a, b, c, d] = this.r[i + set.userData.s * 26], h = 7.5, fall = pt * (1.5 + a * 0.8) - b * 5, y = 7 - (((fall % h) + h) % h), alive = fall > 0 && y > 0.08;
        this.o.position.set(1.5, y, 1.5).addScaledVector(view.right, (c * 2 - 1) * 3.4 + Math.sin(pt * 2 + d * 9) * 0.25).addScaledVector(view.dir, -1.6 + d * 3.4); this.o.position.y = y;
        this.o.rotation.set(pt * (2 + a * 2) + d * 6, d * 6 + pt * 1.3, Math.sin(pt * 3 + c * 6) * 0.7); this.o.scale.setScalar(alive ? 1.05 * on : 0.0001); this.o.updateMatrix();
        set.setMatrixAt(i, this.m.multiplyMatrices(this.o.matrix, set.userData.base));
      }
      set.instanceMatrix.needsUpdate = true;
    }
  }
}
