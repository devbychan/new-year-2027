// Summer: a field of lavender, green hills, a show with water cannons, a round sheep in a gold frame, a boat of swimming tubes, the tidal flat.
import { both } from '../couple.js';
import { ease, clamp01 } from '../../timeline.js';
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = Math.sin, PI = Math.PI, H = Math.SQRT1_2, LAG = 0.07;
const near = (r, f, a, b, d) => Math.hypot(r - a, f - b) < d;
// a group in which x is to the right, y up and z toward the viewer
const front = (k, to) => { const g = k.group(to); g.rotation.y = PI / 4; return g; };
const LOVE = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'].flatMap((r, y) => [...r].flatMap((c, x) => (c === 'x' ? [[x - 2, y - 2]] : [])));

// ---- lavender: she is the middle of it
const MID = [0.45, 3.15], BLOOM = 0.105;
const wide = (t) => { const up = ease((t - 0.16) / 0.3), sw = S(t * 2.1) * 0.05; return { ...both(0.5 + 0.62 * up, 0.95 + 0.84 * up + sw, 0.3 - 0.18 * up), px: MID[0] - 0.77, pz: MID[1] - 2.12, hop: 0.16 * Math.max(0, S(clamp01((t - 0.2) / 0.36) * PI)), lean: S(t * 1.6) * 0.04, hz: S(t * 1.6) * 0.05, hx: -0.12, yaw: -0.2 * up, eyes: t > 1.75 ? 'happy' : 'open', mouth: 'open' }; };
const shoot = (t) => { const up = ease((t - 0.3) / 0.35), d = S(t * 2.4) * 0.012; return { lx: 0.3 - 0.16 * up, ly: 0.95 + 0.72 * up + d, lz: 0.3 + 0.34 * up, rx: -0.3 + 0.24 * up, ry: 0.9 + 0.68 * up + d, rz: 0.3 + 0.32 * up, px: -0.82, pz: 1.3, yaw: 1.2, bend: 0.1 * up, hz: -0.1 * up, hop: Math.abs(S(clamp01(t / 0.3) * PI * 2)) * 0.08, eyes: 'open', mouth: t > 1.2 ? 'open' : 'smile' }; };

// ---- hills: arms on the fence, backs to us, looking at each other
const RAIL = 3.45;
const lean = (t, o) => ({ lx: 0.24, ly: 1.24, lz: 0.62, rx: -0.24, ry: 1.24, rz: 0.62, px: -o * 0.3, pz: RAIL + 0.72 - 2.12, yaw: PI, bend: 0.2, lean: o * (0.05 + S(t * 1.7) * 0.012), hy: o * 1.12 * ease((t - 0.45) / 0.4), hz: o * 0.08, hx: 0.04 + S(t * 2.3 + o) * 0.02, eyes: 'happy', mouth: t > 0.9 ? 'open' : 'smile' });

// ---- splash: a show at night. Everything goes by its beat; FIRE is when the water, the fireworks and the paper go off
const STAGE = 0.75, BEAT = 2.2, FIRE = 0.42, SCREEN = [104, 58];
const beat = (t) => Math.abs(S(t * BEAT * PI));
const jump = (t, o, man) => { const q = t * BEAT + (o > 0 ? 0.32 : 0), h = Math.abs(S(q * PI)); return { ...both(0.56 + S(t * 12 + o) * 0.07, 1.98 + h * 0.06, 0.14), hop: h * 0.36, lean: S(q * PI) * 0.07 * o, hz: S(t * 5 + o) * 0.07, hx: man ? -0.2 : -0.1, px: -0.52 + o * 0.03, pz: 0.75, eyes: 'happy', mouth: 'open' }; };

// ---- frame
const LAND = 0.4, PUFF = 0.72;
const shown = (t, o, man) => {
  const look = ease((t - 0.1) / 0.2) * (1 - ease((t - 0.62) / 0.25)), wow = ease((t - 0.62) / 0.3), jolt = Math.max(0, S(clamp01((t - LAND) / 0.24) * PI)) * 0.12;
  const arms = man ? { lx: 0.42, ly: 0.85 + 0.72 * wow, lz: 0.2 + 0.3 * wow, rx: -0.42, ry: 0.84, rz: 0.2 } : { lx: 0.42 + 0.14 * wow, ly: 0.85 + 0.82 * wow, lz: 0.2 + 0.22 * wow, rx: -0.42 + 0.12 * wow, ry: 0.85 + 0.4 * wow, rz: 0.2 + 0.25 * wow };
  return { ...arms, px: o * 0.5, pz: 0.15, yaw: -o * (0.2 + 1.5 * look), hx: -0.28 * look + S(t * 3) * 0.02, hz: -o * 0.1 * wow, hop: jolt + (man ? 0 : 0.05 * wow * Math.abs(S(t * 6))), eyes: man && wow > 0.5 ? 'happy' : 'open', mouth: man && t < PUFF ? 'smile' : 'open' };
};

// ---- boat: the raft and the two on it move as one
const DOCK = 1.0, bob = (a) => S(a * 4.2) * 0.035, sail = (a) => (CALM ? 0 : 1.35 * (1 - ease(a / DOCK)));
const sailing = (t, o, man) => {
  const a = t + (man ? 0 : LAG), up = ease((a - 0.62) / 0.34), d = sail(a), out = { x: o * (0.5 - 0.4 * up), y: 1.05 + 1.02 * up, z: 0.16 - 0.04 * up }, inn = { x: -o * 0.3, y: 1.1, z: 0.42 }, [l, r] = o > 0 ? [out, inn] : [inn, out];
  return { lx: l.x, ly: l.y, lz: l.z, rx: r.x, ry: r.y, rz: r.z, px: -o * 0.28 - d, pz: -d, py: 0.27 + bob(a) + Math.max(0, S(clamp01((a - DOCK) / 0.3) * PI)) * 0.1, lean: -o * 0.06 * up + S(a * 3.1) * 0.03, hz: -o * (0.06 + 0.12 * up), yaw: -o * 0.1, eyes: up > 0.6 ? 'happy' : 'open', mouth: 'open' };
};

// ---- tidal: she films, he looks where she looks
const film = (t) => { const up = ease((t - 0.1) / 0.5), sw = S(t * 0.9); return { rx: -0.3 + 0.2 * up, ry: 0.95 + 0.7 * up, rz: 0.25 + 0.44 * up, lx: 0.3 - 0.3 * up, ly: 0.95 + 0.56 * up, lz: 0.25 + 0.4 * up, px: -0.3, pz: 1.95, yaw: 2.05 + sw * 0.08, hx: -0.08, eyes: 'open' }; };
const beside = (t) => ({ ...both(0.4, 0.84 + S(t * 1.8) * 0.01, 0.14), px: 0.05, pz: 1.75, yaw: 2.45, hx: -0.1, hz: S(t * 0.9) * 0.03, eyes: 'open' });

export default {
  lavender: {
    ground: { kind: 'field', at: [...MID, 8, 8], time: 1.05, colours: ['#8f78d4', '#6c9639', '#b4a0ec'] }, hide: ['mat', 'mortars', 'yut', 'flowers'],
    pair: { him: shoot, her: wide, blend: 0.3 },
    build(k) {
      // rows along one edge of the island, a plant every half step; the house, the trees and the people keep their room
      const full = [], low = [];
      for (let j = 0; j < 8; j++) for (let i = 0; i < 17; i++) {
        const x = -4.0 + i * 0.52 + (j % 2) * 0.2 + S(i * 7.1 + j) * 0.06, z = 4.12 - j * 0.66 + S(i * 3.7 + j * 2) * 0.07, r = (x - z) * H, f = (x + z) * H;
        if (x > 4.25 || (x < 1.5 && z < -0.35) || z < -1 || near(r, f, -4, -0.5, 0.7) || near(r, f, 3.1, 2.6, 0.3) || near(r, f, -3.1, 2.6, 0.3) || near(r, f, -2.5, 1.4, 0.72) || near(r, f, MID[0], MID[1], 0.66) || near(r, f, -1.63, 3.42, 0.55)) continue;
        (f > 1.9 && f + Math.abs(r) < 6.1 ? full : low).push([x, 0, z, i * 2.4 + j, 1.08 + ((i * 5 + j * 3) % 7) * 0.045, Math.hypot(r - MID[0], f - MID[1])]);
      }
      const beds = [['lavender_plant', full], ['lavender_low', low]].map(([n, p]) => [k.many(n, p, { fine: true }), p]);
      const phone = k.hold('him', 'L', k.part('lavender_phone', null), [0, PI, 0]); phone.scale.setScalar(1.25);
      const flies = [0, 1, 2].map((i) => { const g = k.group(); g.wings = [1, -1].map((s) => { const w = k.part('lavender_wing', g); w.scale.x = s; w.castShadow = false; return w; }); g.home = [[-0.6, 4.6, 1.2], [1.9, 3.5, 1.6], [-0.7, 1.6, 1.8]][i]; return g; });
      const bits = k.dots(56), purple = ['#d8ccf8', '#b4a0ec', '#8f78d4', '#ffffff'].map(k.inv), pop = k.dots(14, true), white = k.inv('#ffffff'), v = new k.THREE.Vector3(); let clicked = 0;
      return (s) => {
        for (const [m, p] of beds) m.grow((i) => s.pop(0.06 + p[i][5] * BLOOM, 0.42), (i) => { const w = S(s.now * 1.9 - (p[i][0] + p[i][2]) * 0.8), g = S(s.now * 0.7 - p[i][0] * 0.45); return [w * 0.05 + g * 0.05, -w * 0.06 - g * 0.05]; });
        phone.scale.setScalar(1.25 * s.pop(0.1));
        flies.forEach((g, i) => { const t = s.now * 0.8 + i * 2.1, [r, f, y] = g.home; g.position.copy(k.at(r + S(t) * 0.55, f + S(t * 1.7) * 0.3, y + S(t * 2.3) * 0.22)); g.rotation.y = PI / 4 + S(t) * 1.2; const b = 0.35 + Math.abs(S(s.now * 9 + i)) * 0.9; g.wings.forEach((w, j) => (w.rotation.z = (j ? -1 : 1) * b)); g.scale.setScalar(1.3 * s.pop(0.55 + i * 0.12)); });
        // petals thrown up where the wave passes
        for (let i = 0; i < 56; i++) { const a = i * 2.4, d = 0.5 + 4.2 * Math.sqrt((i + 0.5) / 56), r = MID[0] + Math.cos(a) * d, f = MID[1] + S(a) * d, age = (s.a - 0.08 - d * BLOOM - (i % 3) * 0.05) / (1.3 + (i % 4) * 0.25), on = age > 0 && age < 1 && s.out > 0.9 && Math.abs(r) + f < 6 && f > 0.6; const [x, y] = on ? s.px(v.copy(k.at(r, f, 0.6 + age * 1.5))) : [0, 0]; bits.set(i, Math.round(x + S(age * 7 + i) * 5 * s.k), Math.round(y - age * age * 12 * s.k), on ? s.dot * (i % 3 ? 1 : 2) : 0, purple[i % 4]); } bits.touch();
        // the picture is taken, twice
        const c = s.a - (s.a > 2.05 ? 2.1 : 1.3), n = s.a > 2.05 ? 2 : c > 0 ? 1 : 0; if (n > clicked && c < 0.3) k.sound.flip(); clicked = n;
        const [x, y] = s.px(v.copy(k.at(-0.9, 3.25, 1.9))), q = c / 0.2, lit = q > 0 && q < 1; pop.set(0, Math.round(x), Math.round(y), lit ? 7 * s.dot : 0, white, 1.4); for (let i = 1; i < 9; i++) { const a = (i * PI) / 4; pop.set(i, Math.round(x + Math.cos(a) * (6 + q * 7) * s.k), Math.round(y + S(a) * (6 + q * 7) * s.k), lit ? s.dot * (i % 2 ? 2 : 3) : 0, white, 1.3); } pop.touch();
      };
    },
  },

  hills: {
    ground: { kind: 'field', at: [0, 2.6, 8, 6], time: 0.6, colours: ['#8bb747', '#6c9639', '#a3c94f'] }, hide: ['mat', 'mortars', 'yut', 'flowers'],
    pair: { both: lean, blend: 0.4 },
    build(k) {
      const g = front(k), land = [['hills_back', 0.05, 0.3, 0.06], ['hills_left', -2.75, 0.75, 0], ['hills_right', 2.75, 0.75, 0.12], ['hills_near', 1.75, 2.35, 0.24]].map(([n, r, f, d]) => { const m = k.part(n, g); m.position.set(r, -0.02, f); m.d = d; return m; });
      const fence = k.part('hills_fence', g); fence.position.set(0, 0, RAIL);
      const spots = [], gold = []; for (let i = 0; i < 74; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 74), r = Math.cos(a) * d * 3.6, f = 3.9 + S(a) * d * 2.2; if (Math.abs(r) + f > 6 || (Math.abs(r) < 1.1 && f > 3.5 && f < 4.6)) continue; (i % 6 ? spots : gold).push([r, 0, f, a, 0.8 + (i % 4) * 0.15]); }
      const tufts = k.many('hills_tuft', spots, { to: g, fine: true }), daisies = k.many('hills_daisy', gold, { to: g, fine: true }), sheep = k.island.sheep, up = { a: 2.6, b: 1.8, h: 1.8 };
      return (s) => {
        const rise = land.map((m) => { const p = s.pop(m.d, 0.5); m.scale.set(0.55 + 0.45 * Math.min(1, p), Math.max(1e-3, p), 0.55 + 0.45 * Math.min(1, p)); m.visible = p > 0.01; return p; });
        fence.scale.set(0.95, Math.max(1e-3, s.pop(0.26)), 0.95);
        tufts.grow((i) => s.pop(0.15 + (i % 7) * 0.03), (i) => [S(s.now * 1.6 + i) * 0.06, S(s.now * 1.3 + i * 2) * 0.07]); daisies.grow((i) => s.pop(0.3 + (i % 5) * 0.04), (i) => [0, S(s.now * 1.5 + i) * 0.1]);
        // the sheep has gone up to graze
        const x = 0.95, z = 0.5, d = Math.hypot(x / up.a, z / up.b), y = up.h * (0.45 * (1 - d * d) + 0.55 * (0.5 + 0.5 * Math.cos(PI * d))); sheep.position.copy(k.at(-2.75 + x, 0.75 + z, 0.04 + y * rise[1])); sheep.scale.setScalar(0.72); sheep.rotation.y = -0.5;
      };
    },
  },

  splash: {
    light: 'evening', still: true,
    ground: [{ kind: 'wet', at: [0, 2.7, 4.6, 3.1], colours: ['#34407e', '#4c98cc', '#a8d4ea'], shine: 1.1 }, { kind: 'water', at: [0, 3.0, 2.6, 1.3], delay: 0.35, colours: ['#2f74ac', '#31447f', '#a8d4ea'], shine: 1.2 }], hide: ['mat', 'mortars', 'yut', 'flowers', 'sheep'],
    pair: { both: jump, blend: 0.22 },
    build(k) {
      const V = k.THREE.Vector3, g = front(k), cap = k.wear('him', k.part('splash_cap', null)), own = k.couple.man.head.children[1], bags = [k.couple.man, k.couple.woman].map((p) => { const o = k.part('splash_bag', p.torso); k.couple.own(o); return o; }); k.couple.own({ set visible(on) { if (!on) own.visible = true; } });
      const plain = (o) => { o.layers.set(3); o.castShadow = o.receiveShadow = false; return o; };
      // the stage in front of the house, with a screen on it
      const stage = k.group(g), DECK = 0.71; stage.position.set(0, 0, STAGE); k.part('splash_stage', stage);
      const edge = plain(k.part('splash_edge', stage)); edge.material = k.glow('#5deff9', 1.3);
      const [W, HT] = SCREEN, page = Object.assign(document.createElement('canvas'), { width: W, height: HT }), pen = page.getContext('2d', { willReadFrequently: true }), light = new Float32Array(W * HT * 4).fill(1), tex = new k.THREE.DataTexture(light, W, HT, k.THREE.RGBAFormat, k.THREE.FloatType);
      const lut = Float32Array.from({ length: 256 }, (_, i) => k.inv(`rgb(${i},${i},${i})`).r * 1.15), screen = plain(new k.THREE.Mesh(new k.THREE.PlaneGeometry(4.9, 2.75), new k.THREE.MeshBasicMaterial({ map: tex }))); screen.position.set(0, 2.5, -0.36); stage.add(screen);
      // blue bars that jump, water that rises, and over them the last word of the place, which only the picture itself knows
      const paint = (t, word) => {
        pen.fillStyle = '#1a2050'; pen.fillRect(0, 0, W, HT);
        for (let i = 0; i < 13; i++) { const h = 8 + 34 * Math.abs(S(t * 7 + i * 1.7)) * (0.5 + 0.5 * beat(t)); pen.fillStyle = i % 2 ? '#31447f' : '#2f74ac'; pen.fillRect(i * 8, HT - h, 7, h); }
        const up = 10 + 14 * ease((t - FIRE) / 1.1); for (let x = 0; x < W; x++) { const y = Math.round(HT - up + S(x * 0.16 + t * 6) * 3); pen.fillStyle = '#4c98cc'; pen.fillRect(x, y, 1, HT); pen.fillStyle = '#ffffff'; pen.fillRect(x, y, 1, 2); }
        if (word) { const z = Math.min(28, (W - 20) / word.length) * (0.94 + 0.08 * beat(t)); pen.font = `${z}px Jua, sans-serif`; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.lineJoin = 'round'; pen.lineWidth = 6; pen.strokeStyle = '#1a2050'; pen.strokeText(word, W / 2, 20); pen.fillStyle = Math.floor(t * BEAT * 2) % 2 ? '#fff39c' : '#ffffff'; pen.fillText(word, W / 2, 20); }
        const d = pen.getImageData(0, 0, W, HT).data; for (let y = 0; y < HT; y++) for (let x = 0; x < W; x++) { const a = (y * W + x) * 4, b = ((HT - 1 - y) * W + x) * 4; for (let c = 0; c < 3; c++) light[b + c] = lut[d[a + c]]; } tex.needsUpdate = true;
      };
      // he rides an invisible horse: one hand on the reins, a lasso in the other
      const singer = k.group(stage); k.part('splash_singer', singer); const [rein, lasso] = [-1, 1].map((q) => { const a = k.part('splash_arm', singer); a.position.set(q * 0.29, 1.0, 0.02); return a; });
      const crowd = [[-1.35, 4.5, 0], [-0.5, 4.8, 1], [0.5, 4.95, 2], [1.3, 4.5, 0], [0.0, 4.15, 1], [-2.3, 3.4, 2], [2.3, 3.4, 1], [-3.0, 2.75, 0], [3.0, 2.75, 2], [0.0, 5.55, 0]].map(([r, f, c], i) => { const m = k.part('splash_fan' + c, g); m.position.set(r, 0, f); m.rotation.y = -r * 0.14; m.i = i; return m; });
      const lamps = [['#ff9ec0', -2.3], ['#5deff9', 2.5]].map(([c, r]) => { const l = new k.THREE.PointLight(k.inv(c), 0, 6); l.position.set(r, 2.6, 1.5); stage.add(l); return l; });
      // six jets straight up from the edge of the deck, the outer ones higher, and one from each side over the people
      const jets = [-2.9, -2.5, -2.1, 2.1, 2.5, 2.9].map((r) => ({ r, top: 0.6 + Math.abs(r) * 1.65 })), guns = [...jets.map((q) => [q.r, DECK, 0.5]), [-3.25, 0, 1.0], [3.25, 0, 1.0]].map(([x, y, z], i) => { const c = k.part('splash_cannon', stage); c.position.set(x, y, z); if (i > 5) { c.rotation.x = 0.5; c.scale.setScalar(1.5); } return c; });
      const arcs = [-1, 1].map((q) => { const a = k.at(q * 3.25, STAGE + 1.3, 0.7), b = k.at(q * 2.15, 4.35, 0.05); return { a, b, at: (u, o) => { o.lerpVectors(a, b, u); o.y += 4 * 3.0 * u * (1 - u); return o; } }; });
      const N = 24, M = 26, wet = new k.THREE.MeshBasicMaterial({ vertexColors: true, color: new k.THREE.Color(1.5, 1.55, 1.7), side: k.THREE.DoubleSide }), drops = k.many('splash_drop', Array.from({ length: 6 * N + 2 * M }, () => [0, 0, 0]), { fine: true }); drops.material = wet;
      const crowns = arcs.map((q) => ['splash_crown', 'splash_ring'].map((n) => { const m = plain(k.part(n)); m.material = wet; m.position.copy(q.b); m.position.y = 0.06; return m; })), mist = [-1, 1].map((q) => { const c = plain(k.part('splash_cloud', stage)); c.q = q; return c; });
      // beams from the lamps on the beam over the stage
      const ray = new k.THREE.CylinderGeometry(0.02, 0.035, 1, 4).translate(0, 0.5, 0), beams = [0, 1, 2, 3, 4, 5].map((i) => { const m = plain(new k.THREE.Mesh(ray, k.glow(['#5deff9', '#ff9ec0', '#a8f0b0'][i % 3], 1.25))); m.position.set(-2.1 + i * 0.84, 4.55, -0.25); stage.add(m); return m; });
      const spray = k.dots(110), paper = k.dots(70), sparks = k.dots(3 * 84, false, true), hands = k.dots(crowd.length * 2);
      const blues = ['#ffffff', '#d4ecf6', '#a8d4ea', '#7cbce0'].map(k.inv), bits = ['#ffd84c', '#ff9ec0', '#ffffff', '#5deff9', '#a8f0b0'].map(k.inv), glowing = ['#5deff9', '#ffffff'].map(k.inv), o = new k.THREE.Object3D(), p = new V(), q = new V(), Z = new V(0, 0, 1);
      const put = (id, w) => { q.sub(p).normalize(); o.position.copy(p); o.quaternion.setFromUnitVectors(Z, q); w = Math.max(1e-4, w); o.scale.set(w, w, w * 1.5); o.updateMatrix(); drops.setMatrixAt(id, o.matrix); };
      const bursts = [[-3.9, 5.5, 0, '#ffd98a'], [3.9, 5.7, 0.3, '#ff9ec0'], [0.1, 6.1, 0.65, '#5deff9']].map(([r, y, at, c]) => ({ p: k.at(r, 0, y), at: FIRE + at, c: k.inv(c) })); let fired = 0;
      paint(0, '물');   // once ahead: the first time is slow
      return (s) => {
        const t = s.calm ? 1.2 : s.a, on = s.out, wetT = t - FIRE, pulse = beat(t), rise = s.pop(0, 0.3); singer.visible = rise > 0.5;
        stage.scale.set(1, Math.max(1e-3, rise), 1); paint(t, s.item?.place?.split(' ').pop()); edge.material.color.copy(k.inv(Math.floor(t * BEAT * 2) % 2 ? '#ff9ec0' : '#5deff9')).multiplyScalar(1.3);
        const arrive = clamp01((t - 0.12) / 0.26); singer.position.set(1.25 + S(t * BEAT * PI) * 0.12, DECK + S(arrive * PI) * 0.9 + pulse * 0.2, 0.2); singer.scale.setScalar(Math.max(1e-3, 1.3 * ease(arrive * 2))); singer.rotation.z = S(t * BEAT * PI) * 0.08;
        rein.rotation.set(1.25 + pulse * 0.25, 0, -0.35); lasso.rotation.set(Math.cos(t * 13) * 0.4, 0, -0.35 + S(t * 13) * 0.4);
        lamps.forEach((l, i) => (l.intensity = on * (i === Math.floor(t * BEAT) % 2 ? 3.2 : 1.2))); guns.forEach((c, i) => { c.visible = rise > 0.5; });
        jets.forEach((j, n) => { const go = clamp01(wetT / 0.32), high = j.top * (0.78 + 0.22 * Math.abs(S(t * BEAT * PI + n * 0.5)));
          const way = (u, i, v) => v.copy(k.at(j.r + S(i * 5.3) * 0.5 * u * u, STAGE + 0.5 + Math.cos(i * 3.1) * 0.35 * u, DECK + 0.5 + high * (1 - (2 * u - 1) ** 2) - (u > 0.5 ? (u - 0.5) * 0.9 : 0)));
          for (let i = 0; i < N; i++) { const u = (i / N + t * 1.15) % 1; way(u, i, p); way(u + 0.02, i, q); put(n * N + i, u / 0.5 < go * 2 && wetT > 0 ? (u < 0.5 ? 0.95 : 0.7) * (1 - 0.35 * u) * on : 0); } });
        arcs.forEach((arc, n) => { const go = clamp01(wetT / 0.5); for (let i = 0; i < M; i++) { const u = (i / M + t * 1.3) % 1; arc.at(u, p); arc.at(u + 0.02, q); put(6 * N + n * M + i, u < go ? (0.7 + 0.5 * u) * on : 0); }
          const hit = clamp01((wetT - 0.45) / 0.15) * on, [c, r] = crowns[n], w = (t * 2.2 + n * 0.3) % 1; c.scale.set(1.15 * hit, (0.7 + 0.5 * Math.abs(S(t * 9 + n))) * hit, 1.15 * hit); r.scale.set(hit * (0.3 + w * 0.45), 1, hit * (0.3 + w * 0.45)); c.visible = r.visible = hit > 0.01; });
        drops.instanceMatrix.needsUpdate = true;
        // fine drops come down over everyone
        for (let i = 0; i < 110; i++) { const u = (i * 0.618 + t * 0.95) % 1, [x, y] = s.px(p.copy(k.at(S(i * 12.9) * 3.4, 1 + ((i * 0.37) % 1) * 4, 4.6 * (1 - u * u)))); spray.set(i, Math.round(x), Math.round(y), wetT > 0.3 && on > 0.9 ? s.dot * (i % 4 ? 1 : 2) : 0, blues[i % 4], 1.05); } spray.touch();
        for (let i = 0; i < 70; i++) { const e = (wetT - 0.15 - (i % 5) * 0.05) / 1.9, side = i % 2 ? 1 : -1, out = 1 - Math.exp(-5 * Math.max(0, e)); const [x, y] = s.px(p.copy(k.at(side * (3.0 - out * 3.2 * ((i * 0.618) % 1)) + S(t * 4 + i) * 0.12, 1.2 + out * 2.4 * ((i * 0.37) % 1), 1.2 + out * (3.2 + 1.6 * S(i * 7.7)) - 3.4 * Math.max(0, e) ** 2))); paper.set(i, Math.round(x), Math.round(y), e > 0 && e < 1 && on > 0.9 ? s.dot * (S(t * 11 + i * 2) > -0.3 ? 2 : 1) : 0, bits[i % 5], 1.15); } paper.touch();
        bursts.forEach((b, n) => { const e = (t - b.at) / 0.95, far = (1 - Math.exp(-3.4 * Math.max(0, e))) * 31, [x, y] = s.px(b.p); for (let i = 0; i < 84; i++) { const ring = i % 3, a = (i % 42) * 2.4, d = far * [1, 0.68, 0.36][ring] * (i < 42 ? 1 : 0.86); sparks.set(n * 84 + i, Math.round(x + Math.cos(a) * d * s.k), Math.round(y + (S(a) * d - 7 * Math.max(0, e) ** 2) * s.k), e > 0 && e < 1 && on > 0.9 && !(e > 0.6 && (i + Math.floor(t * 14)) % 2) ? s.dot * (e < 0.6 && i < 42 ? 3 : 2) : 0, e < 0.12 ? blues[0] : b.c, 1.5); } }); sparks.touch();
        beams.forEach((m, i) => { const a = (i - 2.5) * 0.3 + S(t * 3.2 + i * 0.5) * 0.35; m.rotation.set(0.15, 0, -a); m.scale.set(1, Math.max(1e-3, 2.7 * s.pop(0.25, 0.2)), 1); m.visible = on > 0.5 && t > 0.25; });
        mist.forEach((c) => { const w = wetT * 0.9 + (c.q > 0 ? 0.4 : 0), z = wetT > 0 ? Math.min(1, wetT * 4) * on : 0; c.scale.set(0.8 * z + 1e-3, 0.45 * z + 1e-3, 0.5 * z + 1e-3); c.position.set(c.q * (3.1 + 0.12 * S(w * 5)), 0.15 + 0.06 * S(w * 7), 1.2); });
        const mine = s.out > 0.5 && t > 0.06; own.visible = !mine; cap.rotation.y = -0.42; cap.scale.setScalar(mine ? 0.9 + 0.1 * Math.min(1.4, s.pop(0.06, 0.25)) : 1e-3); for (const b of bags) b.scale.setScalar(Math.max(1e-3, s.pop(0.05)));
        for (const m of crowd) { const h = Math.abs(S(t * BEAT * PI + m.i * 0.4)); m.scale.setScalar(Math.max(1e-3, s.pop(0.04 + m.i * 0.03))); m.position.y = h * 0.22 * on; m.rotation.z = S(t * BEAT * PI + m.i) * 0.07; for (const e of [0, 1]) { const [x, y] = s.px(p.copy(k.at(m.position.x + (e ? 0.38 : -0.38), m.position.z, m.position.y + 1.16))); hands.set(m.i * 2 + e, Math.round(x), Math.round(y), on > 0.9 && t > 0.4 && (m.i + e) % 2 ? s.dot * 3 : 0, glowing[(m.i + Math.floor(t * BEAT * 2)) % 2], 1.5); } } hands.touch();
        if (!s.calm) { const n = bursts.filter((b) => t >= b.at).length; if (n > fired && t - bursts[n - 1].at < 0.2) k.sound.bang(n === 1 ? 0.3 : 0.16, [-0.5, 0.5, 0][n - 1]); fired = n; }
      };
    },
  },

  frame: {
    ground: { kind: 'plain', at: [0, 2.9, 3.5, 2.0], colours: ['#ddbb7e', '#c99a66', '#efdec3'] }, hide: ['mat', 'mortars', 'yut'],
    pair: { both: shown, blend: 0.25 },
    build(k) {
      const g = front(k), pic = k.group(g); k.part('frame_gold', pic); const art = k.part('frame_art', pic); art.position.set(0, 0.29, 0.05); pic.position.z = 0.75;
      const round = k.group(g), head = k.group(round); k.part('frame_sheep', round); k.part('frame_head', head); round.position.set(0, 0, 4.15); head.scale.setScalar(1.3); head.position.set(0, 1.2, 0.68); head.rotation.x = -0.3; const bow = k.part('frame_bow', round); bow.position.set(0, 0.74, 0.84); bow.rotation.x = 0.1;
      const tickets = k.hold('her', 'L', k.part('frame_ticket', null), [0, 0, -0.1]), leaf = k.hold('him', 'L', k.part('frame_leaflet', null), [0, 0, 0.12]);
      for (const o of [tickets, leaf]) o.receiveShadow = false;
      const posts = [-1.75, 1.75].map((r) => { const p = k.part('frame_post', g); p.position.set(r, 0, 1.45); return p; }), rope = k.part('frame_rope', g); rope.position.set(-1.75, 0.92, 1.45); rope.scale.x = 3.5;
      const puffs = Array.from({ length: 8 }, () => k.part('frame_puff', g)), bits = k.dots(26, true), gold = ['#ffd84c', '#fff39c', '#ffffff'].map(k.inv), v = new k.THREE.Vector3(), small = k.island.sheep; let done = false;
      return (s) => {
        const t = s.calm ? 9 : s.a, fall = clamp01((t - 0.1) / (LAND - 0.1)), after = t - LAND, on = s.out;
        pic.position.y = (1 - fall * fall) * 5.2 + (after > 0 ? Math.exp(-after * 9) * Math.abs(S(after * 15)) * 0.35 : 0); pic.rotation.z = after > 0 ? Math.exp(-after * 5) * S(after * 17) * 0.035 : 0.04; pic.scale.setScalar(Math.max(1e-3, on)); pic.visible = t > 0.1;
        // the sheep hops to the front, sees itself, and puffs up
        const go = ease(t / 0.56), swap = t >= PUFF; small.visible = !swap || on < 0.98; if (!swap) { small.position.copy(k.at(-2.5 * (1 - go), 1.4 + 2.6 * go, 0.04 + Math.abs(S(go * PI * 2)) * 0.5)); small.rotation.y = -0.25 - 0.53 * go; const z = 0.95 * (1 + 0.3 * ease((t - 0.58) / (PUFF - 0.58))); small.scale.set(z, z, z); } else if (on < 0.98) { small.scale.setScalar(0.95 * (1 - on)); }
        const q = (t - PUFF) / 0.5, z = swap ? (0.7 + 0.35 * (s.calm ? 1 : k.spring(q))) * on : 0, w = swap ? Math.exp(-(t - PUFF) * 4) * S((t - PUFF) * 20) * 0.08 : 0; round.visible = z > 0.01; round.scale.set(z * (1 + w), z * (1 - w), z * (1 + w)); round.position.y = Math.abs(S(Math.max(0, t - PUFF - 0.5) * 5)) * 0.06; round.rotation.z = S(s.now * 5) * 0.03;
        head.rotation.set(-0.3, S(s.now * 2.4) * 0.25, S(s.now * 2.4) * 0.1); if (swap && !done && t < PUFF + 0.2) k.sound.boing(); done = swap;
        tickets.scale.setScalar(1.35 * s.pop(0.5)); leaf.scale.setScalar(1.3 * s.pop(0.55)); posts.forEach((p, i) => p.scale.setScalar(Math.max(1e-3, s.pop(0.3 + i * 0.06)))); rope.scale.set(3.5, Math.max(1e-3, s.pop(0.42)), 1); rope.visible = on > 0.5 && t > 0.42;
        puffs.forEach((m, i) => { const first = i < 4, e = (t - (first ? LAND : PUFF)) / 0.45, side = i % 2 ? 1 : -1, far = 1 + (i % 4 > 1 ? 0.35 : 0); m.visible = e > 0 && e < 1; m.position.set(first ? side * (1.3 + e * 0.8 * far) : side * (0.7 + e * 0.75 * far), 0.15 + e * 0.3 * far, first ? 1.1 : 4.05); m.scale.setScalar(Math.max(1e-3, (1 - e) * 1.3)); });
        for (let i = 0; i < 26; i++) { const b = (s.now * 0.9 + i * 0.37) % 1, [x, y] = s.px(v.copy(k.at(S(i * 9.1) * 1.75, 1.0, 0.3 + ((i * 0.618) % 1) * 2.9))); bits.set(i, Math.round(x), Math.round(y), t > LAND + 0.15 && on > 0.9 && b < 0.22 && i % 3 === 0 ? s.dot * (b > 0.07 && b < 0.15 ? 5 : 3) : 0, gold[i % 3], 1.2); } bits.touch();
      };
    },
  },

  boat: {
    ground: { kind: 'water', at: [0, 3.7, 7.4, 3.6], time: 0.4, colours: ['#4c98cc', '#2f74ac', '#a8d4ea'], shine: 1.1 }, hide: ['mat', 'mortars', 'yut', 'flowers'],
    pair: { both: sailing, at: 0, blend: 0.2 },
    build(k) {
      const g = front(k), raft = k.group(g); k.part('boat_raft', raft); const flag = k.part('boat_flag', raft), cloth = k.part('boat_cloth', raft), melon = k.part('boat_melon', raft); flag.position.set(1.65, 0.3, -0.6); cloth.position.set(1.76, 2.05, -0.6); melon.position.set(0, 1.42, 0.5); melon.rotation.set(0.2, 0.4, 0.35);
      const buoys = [[-3.2, 1.7], [-2.6, 3.5], [2.7, 3.2], [3.3, 1.5]].map(([r, f]) => { const b = k.part('boat_buoy', g); b.position.set(r, 0, f); return b; }), waves = [[-1.15, 2.2, -1], [1.15, 2.2, 1]].map(([r, f, d]) => { const w = k.part('boat_wave', raft); w.position.set(r, 0.02, f); w.scale.x = d; w.d = d; return w; });
      const bits = k.dots(110), wake = k.dots(46), foam = ['#ffffff', '#d4ecf6'].map(k.inv), gay = ['#ffd84c', '#ff8cb0', '#ffffff', '#7cbce0', '#8f78d4', '#68bf64', '#e83440'].map(k.inv), v = new k.THREE.Vector3(), reds = ['#e83440', '#ff8cb0'].map(k.inv);
      // the outer arms have to go right over the heads: a little longer while the scene is on, and as they were when it goes
      const long = [k.couple.man.arms[1], k.couple.woman.arms[0]], bones = long.flatMap(({ up, fore, hand }) => [[up.children[0], 'uarm'], [fore.children[0], 'farm'], [fore], [hand]].map(([o, mesh]) => ({ o, y: o.position.y, h: mesh && o.scale.y }))), reach = (z) => { for (const { o, y, h } of bones) { o.position.y = y * z; if (h) o.scale.y = h * z; } }; k.couple.own({ set visible(on) { if (!on) reach(1); } }); const ring = k.part('boat_ring', k.island.sheepBody), sheep = k.island.sheep; k.couple.own(ring); ring.position.y = 0.42; ring.scale.set(1.25, 1, 0.95); let rang = false;
      return (s) => {
        sheep.position.y = 0.0 + S(s.now * 2.3) * 0.05; sheep.rotation.z = S(s.now * 1.9) * 0.07;
        const t = s.calm ? 9 : s.a, d = sail(t), z = Math.max(1e-3, s.pop(0, 0.28)), c = t - DOCK; if (c > 0 && c < 0.2 && !rang) k.sound.fanfare(); rang = c > 0;
        raft.position.set(-d, bob(t), 2.12 - d); raft.scale.setScalar(z); raft.rotation.set(S(t * 3.4) * 0.02, 0, S(t * 3.1) * 0.025); cloth.rotation.y = -0.35 + S(s.now * 6) * 0.4; cloth.rotation.z = S(s.now * 5 + 1) * 0.1;
        reach(1 + 1.3 * ease((t - 0.6) / 0.35) * s.out); buoys.forEach((b, i) => { b.scale.setScalar(Math.max(1e-3, 1.2 * s.pop(0.1 + i * 0.05))); b.position.y = -0.04 + S(s.now * 2.6 + i * 1.7) * 0.05; b.rotation.z = S(s.now * 2.1 + i) * 0.16; });
        const fast = clamp01(1 - c * 1.6); waves.forEach((w) => w.scale.set(w.d * (0.5 + 0.9 * fast), 0.4 + fast * (1 + 0.3 * S(t * 20)), 1));
        for (let i = 0; i < 46; i++) { const e = (i * 0.618 + t * 1.2) % 1, side = i % 2 ? 1 : -1, b = sail(Math.max(0, t - e * 0.3)), [x, y] = s.px(v.copy(k.at(side < 0 ? -b - 2.1 - e * 0.5 + S(i) * 0.12 : -b + 1.9 + e * 0.4, 2.12 - b + (side < 0 ? 1.7 : 2.1) - e * 1.5 + S(i * 3) * 0.12, 0.06))); wake.set(i, Math.round(x), Math.round(y), t > 0.1 && t < DOCK + e * 0.5 && s.out > 0.9 ? s.dot * (i % 3 ? 2 : 3) : 0, foam[i % 2]); } wake.touch();
        // paper over the finish, and a heart that rises from theirs
        for (let i = 0; i < 90; i++) { const e = (c - (i % 5) * 0.02) / 1.4, side = i % 2 ? 1 : -1, [x, y] = s.px(v.copy(k.at(side * 2.6, 2.2, 0.9))), u = 1 - Math.exp(-Math.max(0, e) * 4.5), a = 0.75 + S(i * 3.3) * 0.55; bits.set(i, Math.round(x - side * Math.cos(a) * u * (46 + (i % 7) * 9) * s.k + S(e * 9 + i) * 3 * s.k), Math.round(y + (S(a) * u * (74 + (i % 5) * 12) - e * e * 62) * s.k), e > 0 && e < 1 && s.out > 0.9 ? s.dot * (S(e * 18 + i) > 0 ? 2 : 1) : 0, gay[i % 7], 1.1); }
        const faces = [-0.5, 0.5].map((r) => s.px(v.copy(k.at(r, 2.12, 2.45)))); for (let i = 0; i < 90; i++) { const p = bits.geometry.attributes, X = p.position.array[i * 3], Y = p.position.array[i * 3 + 1]; if (faces.some(([a, b]) => Math.hypot(X - a, Y - b) < 16 * s.k)) p.size.array[i] = 0; }   // not over their faces
        const h = ease((c - 0.05) / 0.25) * s.out, [x, y] = s.px(v.copy(k.at(0, 2.12, 3.35))), beat = h > 0.5 ? 4 : 3; LOVE.forEach(([a, b], i) => bits.set(90 + i, Math.round(x + a * beat * s.dot), Math.round(y + 8 * s.k - b * beat * s.dot + S(s.now * 4) * 1.5), h > 0.2 ? beat * s.dot : 0, reds[b < 0 && a < 0 ? 1 : 0], 1.15)); bits.touch();
      };
    },
  },

  tidal: {
    light: 'sunset', still: true,
    ground: { kind: 'wet', at: [0, 3.7, 7.4, 3.7], time: 0.7, colours: ['#4a84ff', '#3a4a98', '#ffc890'], shine: 1.2 }, hide: ['mat', 'mortars', 'yut', 'flowers'],
    pair: { him: beside, her: film, blend: 0.4 },
    build(k) {
      const g = front(k), camera = k.hold('her', 'R', k.part('tidal_camera', null), [0, 0, 0]), rec = k.mesh(new k.THREE.BoxGeometry(0.03, 0.07, 0.07), k.glow('#ff5a4c', 1.6)); camera.add(rec); rec.position.set(-0.1, 0.59, -0.05); rec.castShadow = false;
      const land = [['tidal_shore_l', -5.6, 0.1], ['tidal_shore_r', 5.6, 0.16]].map(([n, r, d]) => { const m = k.part(n, g); m.position.set(r, 0, -7); m.d = d; m.castShadow = false; m.layers.set(3); return m; }), sun = k.mesh(new k.THREE.CircleGeometry(0.62, 24), k.glow('#fff0b0', 1.5)); g.add(sun); sun.castShadow = false;
      const crab = k.part('tidal_crab', g), mud = [[2.35, 2.9, 1], [-2.2, 3.7, 0.8]].map(([r, f, z]) => { const m = k.part('tidal_mud', g); m.position.set(r, 0.02, f); m.z = z; return m; });
      const sea = k.dots(108, false, true), shades = ['#7a5c9c', '#5c5494', '#ffe0a0', '#c46c84'].map(k.inv), glints = k.dots(120), warm = ['#fff0b0', '#ffc46c', '#ffffff', '#f08458'].map(k.inv), v = new k.THREE.Vector3(), sheep = k.island.sheep;
      return (s) => {
        camera.scale.setScalar(Math.max(1e-3, 1.35 * s.pop(0.15))); rec.visible = s.now % 1 < 0.6;
        for (const m of land) { const e = s.calm ? 1 : ease((s.a - m.d) / 0.6); m.position.y = 0.55; m.scale.y = Math.max(1e-3, e * s.out); }
        sun.position.set(5.0, 1.55 - Math.min(2, s.a) * 0.1, -8); sun.quaternion.copy(g.quaternion).invert().multiply(k.view.camera.quaternion); sun.scale.setScalar(Math.max(1e-3, s.pop(0.05, 0.5)));
        const walk = S(s.now * 1.1), step = Math.abs(S(s.now * 9)); crab.position.set(-1.5 + walk * 0.25, 0.02 + step * 0.02, 4.2); crab.rotation.y = S(s.now * 9) * 0.08; crab.scale.setScalar(Math.max(1e-3, 1.35 * s.pop(0.4))); for (const m of mud) m.scale.setScalar(Math.max(1e-3, m.z * s.pop(0.25)));
        const [, base] = s.px(v.copy(k.at(0, -7, 0.55))), wide = k.view.W / 2; for (let i = 0; i < 108; i++) { const j = i % 3, a = (i - j) / 3, X = (((a * 0.618) % 1) * 2 - 1) * wide + S(s.now * 0.7 + a * 2) * 2.5 * s.k, Y = base - (3 + 4 * (a % 4)) * s.k; sea.set(i, Math.round(X) + (j - 1) * 3 * s.dot, Math.round(Y), s.a > 0.25 + (a % 5) * 0.06 && s.out > 0.9 ? s.dot * (a % 2 ? 1 : 2) : 0, shades[a % 4]); } sea.touch();
        sheep.rotation.y = -0.25 + 1.3 * (s.calm ? 1 : ease(s.a / 0.5));
        // light on the wet sand: short flat strokes that come and go, thickest under the sun
        for (let i = 0; i < 40; i++) { const u = (i * 0.618) % 1, w = (i * 0.414) % 1, f = 1.0 + u * 4.6, r = 2.4 - f * 0.55 + (w - 0.5) * (1.4 + u * 2.2), b = S(s.now * 1.3 + i * 2.4), on = b > -0.1 && Math.abs(r) + f < 5.9 && !(r > -1.35 && r < 1.1 && f < 4.5) && s.a > 0.35 && s.out > 0.9, [x, y] = s.px(v.copy(k.at(r, f, 0.03))); for (let j = 0; j < 3; j++) glints.set(i * 3 + j, Math.round(x) + (j - 1) * 2 * s.dot, Math.round(y), on && (j === 1 || b > 0.45) ? s.dot * (j === 1 && b > 0.8 ? 2 : 1) * 1 : 0, warm[i % 4], 1.05); } glints.touch();
      };
    },
  },
};
