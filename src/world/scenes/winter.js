// Winter: a rink, ice fishing, a snowboarding sheep, a lake shore, a sea wall at sunset, the northern lights, a pond at night, a rose.
import { both } from '../couple.js';
import { ease, clamp01 } from '../../timeline.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, mix = (a, b, k) => a + (b - a) * k;
const [R0, F0, HIM, HER] = [[-0.806, 0.75], 2.12, 1.06, 0.969];
// arms by where they are: inner is the hand on the partner's side. o: -1 for him on the left, 1 for her on the right
const arms = (o, inner, outer, rest) => { const [l, r] = o < 0 ? [inner, outer] : [outer, inner]; return { lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], ...rest }; };
// where a hand has to be, in its owner's own frame, to touch a place of the yard: r to the right, y up, f nearer; p is the rest of the pose
const reach = (o, p, r, y, f) => {
  const yaw = p.yaw ?? 0, a = yaw - o * 0.16 * (1 - (p.kneel ?? 0)) * Math.max(0, C(yaw)), k = o < 0 ? HIM : HER, x = r - R0[o < 0 ? 0 : 1] - (p.px ?? 0), z = f - F0 - (p.pz ?? 0);
  return [(x * C(a) - z * S(a)) / k, (y - 0.09 - (p.py ?? 0)) / k - (p.hop ?? 0), (x * S(a) + z * C(a)) / k];
};
// 1 while the picture is on, 0 in its last moments: whoever sits on something that goes away gets down in time
const stay = (t, len = 2) => 1 - ease((t - len + 0.24) / 0.22);
// the yard as one sees it: inside, x is to the right and z toward the viewer
const yard = (k) => { const g = k.group(); g.rotation.y = PI / 4; return g; };
// things that belong to one of the two and turn with a piece of them; there only while the scene is on
const dress = (k, piece, name) => { const m = k.part(name, null); piece.add(m); k.couple.own(m); m.material = k.couple.woman.legs.material; return m; };
const vee = (k) => { const m = k.part('winter_vee', null); m.material = k.couple.woman.legs.material; return k.hold('her', 'L', m, [0, 0, 0.12]); };
// flat gleams on water: put(i => [x, z, width, depth])
const gleams = (k, n, hex, gain, to) => {
  const g = new k.THREE.PlaneGeometry(1, 1); g.rotateX(-PI / 2); const m = new k.THREE.InstancedMesh(g, k.glow(hex, gain), n), o = new k.THREE.Object3D(); m.frustumCulled = false; to.add(m);
  m.put = (f) => { for (let i = 0; i < n; i++) { const [x, z, w, d] = f(i); o.position.set(x, 0.062, z); o.scale.set(Math.max(1e-4, w), 1, Math.max(1e-4, d)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }; return m;
};
// the sheep on its feet, eyes open
const awake = ({ island: i }) => { i.legs.scale.y = i.legs.scale.x; i.sheepBody.position.y = 0; i.sheepHead.rotation.z = 0; i.sOpen.visible = true; i.sShut.visible = false; };
// the tree with two sets of lights that take turns
const lights = (k, tree) => { const sets = ['winter_bulbs_a', 'winter_bulbs_b'].map((n) => { const m = k.part(n, tree); m.material = k.glow('#ffd84c', 1); m.castShadow = false; m.base = m.material.color.clone(); return m; }); return (now) => sets.forEach((m, i) => m.material.color.copy(m.base).multiplyScalar(1.5 + 1.1 * S(now * 5 + i * PI))); };

// ---- rink: both glide from side to side, she a little behind him
const GLIDE = 3.3, glide = (t, o) => { const w = t * GLIDE - (o > 0 ? 0.35 : 0); return { px: 0.5 * S(w), pz: 0.35 + 0.22 * S(w * 2 + 0.6), v: C(w) }; };
// ---- icefish: a pull at 0.42, and the fish is out
const PULL = 0.42, HOLE = [0.02, 3.72];
// ---- slope: the run (0.3 to 1.2), the air, the landing; the same shape as in blender/scenes/winter.py
const TOP = [-3.45, 1.5], WAY = [0.805, 0.593], LIP = 3.95, high = (q) => { if (q > 3.1) return 0.2 + 0.46 * ((q - 3.1) / 0.85) ** 1.6; const k = clamp01((q - 0.35) / 2.75); return 1.7 - 1.5 * k * k * (3 - 2 * k); };
const GO = 0.35, JUMP = 1.2, LAND = 1.78, STOP = 2.15;
function ride(t) {                                                                 // where the board is: r, f, y, heading in the yard, pitch, spin, and how fast
  const a0 = Math.atan2(-WAY[1], WAY[0]);
  if (t < JUMP) { const k = clamp01((t - GO) / (JUMP - GO)), q = 0.3 + (LIP - 0.3) * k ** 1.7, y = high(q); return { r: TOP[0] + WAY[0] * q, f: TOP[1] + WAY[1] * q, y, yaw: a0, pitch: Math.atan2(high(q + 0.12) - high(q - 0.12), 0.24), spin: 0, fast: k }; }
  const r1 = TOP[0] + WAY[0] * LIP, f1 = TOP[1] + WAY[1] * LIP, r2 = 1.05, f2 = 4.35;
  if (t < LAND) { const k = (t - JUMP) / (LAND - JUMP); return { r: mix(r1, r2, k), f: mix(f1, f2, k), y: 0.66 * (1 - k) + 0.1 * k + 3.4 * k * (1 - k), yaw: a0, pitch: 0.5 * (1 - k) - 0.15 * k, spin: -2 * PI * ease(k * 1.05), fast: 1, air: 1 }; }
  const k = clamp01((t - LAND) / (STOP - LAND)), e = 1 - (1 - k) ** 2; return { r: mix(r2, 1.75, e), f: mix(f2, 4.0, e), y: 0.1, yaw: mix(a0, -0.62, ease(k)), pitch: 0, spin: 0, fast: 1 - e, down: 1 };
}

export default {
  rink: {
    ground: { kind: 'ice', at: [0, 2.6, 3.8, 3.3], colours: ['#a8d6ee', '#8cc8e8', '#dcf0fa'] }, hide: ['mat', 'yut', 'mortars', 'sheep'],
    pair: {
      him: (t, o) => { const { v, ...p } = glide(t, o), w = S(t * 13) * 0.07; return arms(o, [0.68, 1.42 + w, 0.18], [-0.68, 1.42 - w, 0.18], { ...p, py: 0.13, lean: -v * 0.17 + w * 0.3, yaw: v * 0.35, hz: v * 0.1, eyes: 'happy', mouth: 'open' }); },
      her: (t, o) => { const { v, ...p } = glide(t, o); return arms(o, [-0.62, 1.2, 0.2], [0.66, 1.92, 0.34], { ...p, py: 0.13, lean: -v * 0.15, yaw: v * 0.3, hz: -0.08 + v * 0.08, eyes: 'happy', mouth: 'open' }); },
    },
    build(k) {
      const y = yard(k), rail = k.part('rink_rail', y), tree = k.group(y), bulbs = lights(k, tree), { man, woman } = k.couple; k.part('winter_tree', tree); tree.position.set(2.12, 0.02, 0.3);
      const hats = [man, woman].map((p) => dress(k, p.head, 'rink_helmet')), boots = [man, woman].map((p) => dress(k, p.legsG, p.man ? 'rink_skates_m' : 'rink_skates_w')), v = vee(k);
      const lamp = new k.THREE.PointLight(0xffb050, 0, 4); lamp.position.copy(k.at(2.1, 1.3, 1.4)); k.root.add(lamp);
      const bits = k.dots(72), white = k.inv('#ffffff'), p = new k.THREE.Vector3();
      return (s) => {
        rail.scale.y = Math.max(1e-3, s.pop(0.02)); tree.scale.setScalar(Math.max(1e-3, 1.08 * s.pop(0.16))); bulbs(s.calm ? 0 : s.now); lamp.intensity = 5 * s.out;
        hats.forEach((h, i) => { h.scale.setScalar(Math.max(1e-3, s.pop(0.04 + i * 0.08, 0.26))); h.position.y = (1 - s.span(0.04, 0.3)) * 0.5; }); boots.forEach((b) => b.scale.setScalar(Math.max(1e-3, s.out * Math.min(1, s.a * 8 + (s.calm ? 1 : 0))))); v.scale.setScalar(Math.max(1e-3, 1.45 * s.pop(0.15)));
        // ice shaved off by the blades
        let n = 0; for (const o of [-1, 1]) for (let i = 0; i < 36; i++) { const born = 0.12 + i * 0.05, age = (s.a - born) / 0.34, on = age > 0 && age < 1 && s.out > 0.9 && !s.calm; if (!on) { bits.set(n++, 0, 0, 0); continue; } const g = glide(born, o), [x, z] = s.px(p.copy(k.at(R0[o < 0 ? 0 : 1] + g.px + (i % 2 ? 0.16 : -0.16), F0 + g.pz + 0.2, 0.06))), d = -Math.sign(g.v) * (6 + (i % 5) * 4) * s.k * age * (0.5 + Math.abs(g.v)); bits.set(n++, Math.round(x + d), Math.round(z + (S(age * PI) * (4 + (i % 3) * 3)) * s.k), s.dot * (i % 3 ? 1 : 2), white); }
        bits.touch();
      };
    },
  },
  icefish: {
    ground: [{ kind: 'plain', at: [0, 2.6, 4.2, 3.7], colours: ['#ecf4fc', '#d4e6f4', '#ffffff'] }, { kind: 'ice', at: [0, 3.75, 2.3, 1.5], colours: ['#a8d6ee', '#8cc8e8', '#dcf0fa'] }], hide: ['mat', 'yut', 'mortars'],
    pair: {
      him: (t, o) => { const up = ease((t - PULL) / 0.22), c = t - PULL - 0.2, p = { px: -0.26, pz: 0.05, bend: 0.2 * (1 - up) - 0.05 * up, lean: 0.06 * up, hop: c > 0 ? 0.1 * Math.exp(-c * 3) * Math.abs(S(c * 9)) : 0 }; return arms(o, reach(o, p, mix(-0.2, -0.02, up), mix(1.05, 2.2, up) + (1 - up) * S(t * 16) * 0.05, mix(2.95, 2.62, up)), [-0.46, mix(1.05, 1.15, up), 0.28], { ...p, hx: 0.22 * (1 - up) - 0.05 * up, hy: 0.25 * up, eyes: up > 0.5 ? 'happy' : 'open', mouth: up > 0.4 ? 'open' : 'smile' }); },
      her: (t, o) => { const up = ease((t - PULL - 0.08) / 0.24), h = Math.abs(S((t - PULL) * 6.2)) * up; return { ...both(mix(0.2, 0.62 + S(t * 12) * 0.05, up), mix(1.3, 2.02 + h * 0.05, up), mix(0.4, 0.2, up)), px: 0.4, hop: h * 0.17, hx: 0.2 * (1 - up) - 0.08 * up, hy: -0.28 * up, hz: S(t * 5) * 0.05, eyes: up > 0.5 ? 'happy' : 'open', mouth: up > 0.3 ? 'open' : 'smile' }; },
    },
    build(k) {
      const y = yard(k), hole = k.part('icefish_hole', y), chair = k.part('icefish_chair', y), fish = k.group(), tail = k.group(fish), line = k.part('icefish_line'); k.part('icefish_body', fish); k.part('icefish_tail', tail); tail.position.y = -1.0; hole.position.set(HOLE[0], 0, HOLE[1]); chair.position.set(2.42, 0.02, 2.8); chair.rotation.y = -0.45;
      const scarf = dress(k, k.couple.woman.torso, 'icefish_scarf'), wet = k.dots(64), tints = ['#ffffff', '#d4ecf6', '#7cbce0'].map(k.inv), hand = new k.THREE.Vector3(), end = new k.THREE.Vector3(), from = k.at(HOLE[0], HOLE[1], 0), down = new k.THREE.Vector3(0, -1, 0), d = new k.THREE.Vector3(), v = new k.THREE.Vector3();
      return (s) => {
        const c = s.a - PULL, live = s.calm ? 0 : 1, up = ease(c / 0.3), swing = live * 0.4 * Math.exp(-Math.max(0, c - 0.2) * 1.3) * S(c * 7.5) * up, flap = live * Math.exp(-Math.max(0, c - 0.3) * 0.5) * S(s.now * 25) * up;
        hole.scale.setScalar(Math.max(1e-3, s.pop(0.02, 0.28))); chair.scale.setScalar(Math.max(1e-3, s.pop(0.14))); scarf.scale.setScalar(Math.max(1e-3, s.pop(0.05)));
        k.couple.man.arms[0].hand.getWorldPosition(hand); end.set(hand.x + swing * 0.3, hand.y - 0.36, hand.z - swing * 0.3).lerp(d.copy(from).setY(-0.5), 1 - up); end.y += S(up * PI) * 0.35;
        fish.position.copy(end); fish.rotation.set(0, PI / 4 + live * S(s.now * 6) * 0.22, swing * 0.9 + flap * 0.13); tail.rotation.z = -flap * 0.55; fish.scale.setScalar(Math.max(1e-3, 1.32 * (c > 0 ? 1 : 0) * s.out)); end.y += 0.08;
        if (c <= 0) end.copy(from); d.copy(end).sub(hand); line.position.copy(hand); line.scale.set(s.out > 0.5 ? 1 : 1e-3, d.length(), 1); line.quaternion.setFromUnitVectors(down, d.normalize());
        // the splash, then drops from the tail
        const [x, z] = s.px(v.copy(from).setY(0.1)); let n = 0;
        for (let i = 0; i < 50; i++) { const q = (c - (i % 4) * 0.02) / (0.5 + (i % 5) * 0.06), a = i * 2.4, w = C(a) * (6 + (i % 7) * 3.2), h = 26 + (i % 6) * 9; wet.set(n++, Math.round(x + w * q * s.k), Math.round(z + (S(a) * 5 + 4 * h * q * (1 - q)) * s.k), q > 0 && q < 1 && !s.calm ? s.dot * (i % 4 ? 2 : 3) : 0, tints[i % 3]); }
        for (let i = 0; i < 14; i++) { const q = ((c - 0.3) * 1.9 + i / 14) % 1, [a, b] = s.px(v.copy(fish.position).setY(fish.position.y - 1.3)); wet.set(n++, Math.round(a + ((i * 7) % 9 - 4) * s.k), Math.round(b - q * q * 26 * s.k), live && c > 0.3 && c < 1.3 && s.out > 0.9 && i % 3 ? s.dot * 2 : 0, tints[1 + (i % 2)]); }
        wet.touch();
      };
    },
  },
  slope: {
    ground: { kind: 'plain', at: [0, 2.5, 4.1, 3.6], colours: ['#e8f2fb', '#d4ecf6', '#ffffff'] }, hide: ['mat', 'yut', 'mortars'],
    pair: {
      him: (t, o) => { const g = ride(t), air = t > JUMP - 0.1, h = air ? Math.abs(S((t - JUMP) * 5.4)) : 0, look = clamp01((g.r + 3.4) / 5); return { ...both(air ? 0.52 + S(t * 11) * 0.05 : 0.2, air ? 1.96 + h * 0.05 : 1.36, air ? 0.14 : 0.42), px: 0.12, pz: -0.15, hop: h * 0.2, hy: mix(-0.6, 0.45, look), hx: 0.1, eyes: air ? 'happy' : 'open', mouth: 'open' }; },
      her: (t, o) => { const g = ride(t), air = t > JUMP - 0.02, h = air ? Math.abs(S((t - JUMP) * 5.4 + 0.5)) : 0, look = clamp01((g.r + 3.4) / 5); return { ...both(air ? 0.54 + S(t * 12) * 0.05 : 0.17, air ? 1.96 + h * 0.05 : 1.42, air ? 0.14 : 0.4), px: 0.1, pz: -0.15, hop: h * 0.22, hy: mix(-0.7, 0.3, look), hx: 0.08, hz: S(t * 6) * 0.04, eyes: air ? 'happy' : 'open', mouth: 'open' }; }, blend: 0.4,
    },
    build(k) {
      const y = yard(k), ramp = k.part('slope_ramp', y), net = k.many('slope_net', [[0, 0, 0]], { to: y, fine: true }), poles = k.part('slope_poles', y), sheep = k.island.sheep, muffs = dress(k, k.couple.woman.head, 'slope_muffs');
      const board = k.part('slope_board', null), goggles = k.part('slope_goggles', null); sheep.add(board); k.couple.own(board); k.island.sheepHead.add(goggles); k.couple.own(goggles); board.position.y = -0.01;
      const bits = k.dots(110), tints = ['#ffffff', '#e4eefc', '#ffffff'].map(k.inv), v = new k.THREE.Vector3();
      return (s) => {
        awake(k); const t = s.calm ? 9 : s.a, g = ride(t), on = s.pop(0.04, 0.3), sink = g.down ? Math.exp(-(t - LAND) * 9) : 0;
        ramp.scale.y = Math.max(1e-3, s.pop(0, 0.36)); poles.scale.y = Math.max(1e-3, s.pop(0.08)); net.grow(() => 1); net.scale.y = Math.max(1e-3, s.pop(0.14)); muffs.scale.setScalar(Math.max(1e-3, s.pop(0.05)));
        const hop = t > STOP ? Math.abs(S((t - STOP) * 6)) * 0.12 * s.out : 0, k0 = Math.min(1, s.out + 0.001);
        sheep.position.copy(k.at(g.r, g.f, (g.y + 0.1) * (t < JUMP ? ramp.scale.y : 1) + hop)); sheep.rotation.set(0, PI / 4 + g.yaw + g.spin, g.pitch); sheep.scale.setScalar(Math.max(1e-3, 0.98 * on));
        k.island.sheepBody.scale.set(1, 1 - sink * 0.25, 1); k.island.sheepBody.rotation.set(g.air ? 0 : S(t * 9) * 0.05 * (g.fast ?? 0), 0, 0);
        // snow behind the board, and a cloud of it where it lands
        let n = 0; for (let i = 0; i < 60; i++) { const born = GO + 0.1 + (i / 60) * (STOP - GO - 0.1), age = (t - born) / 0.42, b = ride(born), show = age > 0 && age < 1 && !b.air && s.out > 0.9 && !s.calm; if (!show) { bits.set(n++, 0, 0, 0); continue; } const [x, z] = s.px(v.copy(k.at(b.r - 0.5 * (b.down ? 0 : 1), b.f - 0.2, b.y + 0.05))), side = i % 2 ? 1 : -1; bits.set(n++, Math.round(x - ((i % 4) * 4 + 4) * age * s.k), Math.round(z + (S(age * PI * 0.8) * (6 + (i % 5) * 4) + side * age * 5) * s.k), s.dot * (age < 0.5 ? 3 : 2), tints[i % 3]); }
        for (let i = 0; i < 50; i++) { const q = (t - LAND) / (0.55 + (i % 4) * 0.08), a = i * 2.4, [x, z] = s.px(v.copy(k.at(1.05, 4.35, 0.05))); bits.set(n++, Math.round(x + C(a) * (14 + (i % 6) * 6) * (1 - (1 - q) ** 2) * s.k), Math.round(z + (S(a) * 7 * q + (14 + (i % 5) * 8) * 4 * q * (1 - q) * 0.6) * s.k), q > 0 && q < 1 && !s.calm ? s.dot * (q < 0.5 ? 3 : 2) : 0, tints[i % 3]); }
        bits.touch();
      };
    },
  },
  shore: {
    still: true, ground: [{ kind: 'plain', at: [0, 2.0, 4.6, 4.4], colours: ['#ddbb7e', '#c99a66', '#f2dfb4'] }, { kind: 'water', at: [0.5, 5.7, 5.0, 2.25], colours: ['#7cbce0', '#4c98cc', '#e4f4fc'], delay: 0.1 }], hide: ['mat', 'yut', 'mortars'],
    pair: {
      him: (t, o) => ({ ...both(0.3, 0.52, 0.4), rx: -0.36, kneel: 1, px: 0.3, pz: 0.25, lean: 0.05 + S(t * 2.4) * 0.03, hz: -0.1 + S(t * 2.4) * 0.03, eyes: 'happy', mouth: 'open' }),
      her: (t, o) => arms(o, [-0.3, 0.5, 0.4], [0.56, 1.2 + S(t * 4) * 0.02, 0.3], { kneel: 1, px: -0.2, pz: 0.3, lean: 0.1 + S(t * 2.4) * 0.03, hz: 0.14 + S(t * 2.4 + 0.4) * 0.04, eyes: 'open', mouth: 'open' }),
    },
    build(k) {
      const y = yard(k), v = vee(k), put = (list) => list.map(([r, f, z = 1], i) => [r, 0.02, f, i * 2.1, z]);
      const tall = [], low = []; for (let i = 0; i < 26; i++) { const a = i / 25, j = (i * 0.618) % 1; tall.push([1.9 + a * 1.75, 3.15 - a * 1.35 + (j - 0.5) * 0.75, 0.95 + j * 0.4]); } for (let i = 0; i < 9; i++) { const j = (i * 0.618) % 1; tall.push([-2.3 - (i / 8) * 1.2, 3.1 - (i / 8) * 0.9 + (j - 0.5) * 0.5, 0.8 + j * 0.3]); } for (let i = 0; i < 18; i++) { const a = i / 17, j = (i * 0.618) % 1; low.push(i < 11 ? [1.7 + a * 2.2, 3.45 - a * 1.4 + (j - 0.5) * 0.5, 1] : [-2.0 - (a - 0.6) * 3, 3.4 - (a - 0.6) * 2.4 + j * 0.3, 0.9]); }
      const a = k.many('shore_reed', put(tall), { to: y, fine: true }), b = k.many('shore_reed2', put(low), { to: y, fine: true }), stones = [[-1.35, 3.75, 1], [0.95, 3.6, 0.8]].map(([r, f, z]) => { const m = k.part('shore_stone', y); m.position.set(r, 0, f); m.rotation.y = r; m.size = z; return m; });
      const glint = gleams(k, 26, '#ffffff', 1.3, y);
      return (s) => {
        const wind = (i) => { const w = S(s.now * 1.9 - i * 0.22) * 0.09 + S(s.now * 3.1 + i) * 0.03; return [w * 0.4, -0.05 + w]; };
        a.grow((i) => s.pop(0.03 + (i % 9) * 0.025), wind); b.grow((i) => s.pop(0.05 + (i % 7) * 0.03), wind); stones.forEach((m) => m.scale.setScalar(Math.max(1e-3, m.size * s.pop(0.1)))); v.scale.setScalar(Math.max(1e-3, 1.45 * s.pop(0.15)));
        glint.put((i) => { const j = (i * 0.618) % 1, f = 4.05 + ((i * 0.37 + (i % 3) * 0.29) % 1) * 1.7, r = (j - 0.5) * 2 * Math.max(0.2, 6 - f), tw = Math.max(0, S(s.now * 3 + i * 2.4)); return [r, f, 0.3 * tw * s.out * s.span(0.3, 0.6), 0.08]; });
      };
    },
  },
  seawall: {
    light: 'sunset', still: true, ground: [{ kind: 'water', box: true, at: [0, 1.0, 6.4, 2.1], colours: ['#f0925a', '#c86a5c', '#ffd890'] }, { kind: 'plain', box: true, at: [0, 5.1, 6.4, 2.0], colours: ['#4b4650', '#3c3848', '#5a5058'] }], hide: ['mat', 'yut', 'mortars', 'sheep'],
    pair: {
      him: (t, o) => { const u = stay(t); const p = { yaw: PI, kneel: 1, px: 0.36, pz: 1.1 * u, py: 0.68 * u, lean: -0.05 + S(t * 1.6) * 0.012, hz: -0.12, hx: -0.02, hy: -0.45 }, [x, y, z] = reach(o, p, 0.62, 1.42, 3.72); return { ...p, lx: 0.34, ly: 0.46, lz: 0.3, rx: x, ry: y, rz: z }; },
      her: (t, o) => { const u = stay(t); return { yaw: PI, kneel: 1, px: -0.34, pz: 1.04 * u, py: 0.76 * u, lean: -0.2 + S(t * 1.6) * 0.012, hz: -0.42, hx: -0.02, hy: 0.2, lx: 0.2, ly: 0.5, lz: 0.4, rx: -0.2, ry: 0.5, rz: 0.4 }; }, blend: 0.36,
    },
    build(k) {
      const y = yard(k), blocks = [-2.72, -1.63, -0.54, 0.54, 1.63, 2.72].map((r, i) => { const m = k.part('seawall_block', y); m.position.set(r, 0, 3.34 - 0.03 * r * r); m.rotation.y = r * 0.06 + (i % 2) * PI; return m; }), line = k.part('seawall_line', y), buoy = k.part('seawall_buoy', y); line.position.set(0.1, 0, 4.75); line.rotation.y = -0.12;
      const hills = [['seawall_hill', '#8f5a78'], ['seawall_isle', '#663645']].map(([n, c], i) => { const m = k.part(n, y); m.material = k.glow(c); m.castShadow = false; m.position.set(0, -4 / C(PI / 6), -8 + i * 0.1); return m; }), sun = gleams(k, 60, '#fff39c', 0.85, y);
      return (s) => {
        blocks.forEach((m, i) => m.scale.setScalar(Math.max(1e-3, s.pop(0.02 + Math.abs(i - 2.5) * 0.04, 0.3)))); line.scale.set(1, 1, Math.max(1e-3, s.pop(0.2))); buoy.scale.setScalar(Math.max(1e-3, s.pop(0.2))); buoy.position.set(2.35, S(s.now * 2) * 0.03, 1.75); buoy.rotation.z = S(s.now * 1.6) * 0.15;
        hills.forEach((m, i) => (m.position.y = -4 / C(PI / 6) - 2.6 * (1 - s.pop(0.05 + i * 0.06, 0.4))));
        sun.put((i) => { const row = i % 15, j = (i * 0.618 + row * 0.13) % 1, tw = S(s.now * 2.2 + i * 1.7); return [-1.75 + (j - 0.5) * (0.9 + 0.09 * row) + S(s.now * 0.9 + row) * 0.08, 0.45 + row * 0.165, Math.max(0, 0.2 + tw * 0.26) * s.out * s.span(0.15 + row * 0.01, 0.4), 0.085]; });
        // sitting on a block the clothes fold up instead of spreading as they do on the ground
        const sit = ease((s.a - 0.05) / 0.3) * s.out; for (const [p, x, h] of [[k.couple.man, 0.72, 1.1], [k.couple.woman, 0.6, 1.0]]) { const q = p.lower.scale; q.set(mix(q.x, q.x * x, sit), mix(q.y, q.y * h, sit), mix(q.z, q.z * x * 0.86, sit)); }
      };
    },
  },
  aurora: {
    aurora: true, still: true, ground: { kind: 'wet', at: [0, 2.4, 4.4, 3.9], colours: ['#c4dcf0', '#e0f0fa', '#9ce8c4'] }, hide: ['mat', 'yut', 'mortars'],
    pair: {
      him: (t, o) => { const g = ease((t - 0.1) / 0.6), p = { px: 0.14 * g, yaw: 0.5 * g, lean: S(t * 1.8) * 0.02 }; return arms(o, reach(o, p, 0, 1.02 + S(t * 3) * 0.03, 2.3), [-0.42, 0.82, 0.16], { ...p, hy: 0.25 * g, hz: -0.05, hx: 0.05, eyes: t > 1.1 ? 'happy' : 'open' }); },
      her: (t, o) => { const g = ease((t - 0.1) / 0.6), p = { px: -0.1 * g, yaw: -0.5 * g, lean: S(t * 1.8) * 0.02 }; return arms(o, reach(o, p, 0, 1.02 + S(t * 3) * 0.03, 2.3), [0.42, 0.82, 0.16], { ...p, hy: -0.25 * g, hz: 0.06, hx: -0.08, eyes: t > 1.1 ? 'happy' : 'open' }); }, blend: 0.45,
    },
    build(k) {
      const y = yard(k), big = [], small = [], at = [[-3.9, 1.35, 1.25], [-3.45, 0.85, 1.5], [-2.35, 3.55, 1.15], [-1.75, 4.15, 0.85], [-2.75, 3.1, 0.8], [2.4, 3.45, 1.2], [1.75, 4.05, 0.9], [2.85, 2.95, 0.85], [3.3, 0.95, 1.5], [2.45, 0.75, 1.2], [3.95, 1.5, 1.15], [-1.95, 0.75, 1.05]];
      at.forEach(([r, f, z], i) => big.push([r, 0, f, i * 1.7, z])); [[-1.1, 4.75, 0.9], [1.05, 4.7, 0.85], [-0.5, 5.35, 0.7], [0.55, 5.4, 0.8], [-3.35, 2.1, 0.8], [3.55, 2.1, 0.8]].forEach(([r, f, z], i) => small.push([r, 0, f, i * 2.3, z]));
      const a = k.many('aurora_tree', big, { to: y }), b = k.many('aurora_tree2', small, { to: y }), drifts = [[-2.0, 2.9, 0.9], [1.9, 2.85, 1], [0.1, 4.75, 1.15], [-3.0, 1.75, 0.8]].map(([r, f, z], i) => { const m = k.part('aurora_drift', y); m.position.set(r, 0, f); m.rotation.y = i * 2; m.size = z; return m; });
      const cap = dress(k, k.couple.woman.head, 'aurora_beanie'); cap.geometry = cap.geometry.clone(); cap.geometry.computeVertexNormals(); cap.material = k.couple.woman.head.children[0].material; cap.receiveShadow = false;   // knitted, so shaded as softly as a face
      const wool = [cap, ...[k.couple.man, k.couple.woman].map((p) => dress(k, p.torso, 'aurora_warmer'))];
      const glow = new k.THREE.PointLight(0x4cf0a0, 0, 8, 1.3); glow.position.copy(k.at(-2.6, 3.4, 2.5)); k.root.add(glow); const fog = k.dots(24), white = k.inv('#e0f0fc'), v = new k.THREE.Vector3();
      return (s) => {
        wool.forEach((m, i) => m.scale.setScalar(Math.max(1e-3, s.pop(0.04 + i * 0.05, 0.26)))); a.grow((i) => s.pop(0.02 + (i % 7) * 0.04)); b.grow((i) => s.pop(0.1 + i * 0.04)); drifts.forEach((m, i) => m.scale.setScalar(Math.max(1e-3, m.size * s.pop(0.05 + i * 0.04))));
        glow.intensity = (6 + 4 * S(s.now * 1.9)) * s.span(0.1, 0.8) * s.out;
        // their breath
        let n = 0; for (const [j, p] of [k.couple.man, k.couple.woman].entries()) { const [x, z] = s.px(p.head.localToWorld(v.set(0, 0.16, 0.42))), q = ((s.now * 0.55 + j * 0.5) % 1), d = j ? -1 : 1; for (let i = 0; i < 12; i++) fog.set(n++, Math.round(x + d * (2 + q * 9 + (i % 4) * 2 * q) * s.k), Math.round(z + (q * 7 + ((i * 5) % 7 - 3) * q * 1.3) * s.k), !s.calm && q < 0.6 && s.out > 0.9 && s.a > 0.5 && i < 12 * (1 - q) ? s.dot * (q > 0.2 && i % 2 ? 2 : 1) : 0, white); }
        fog.touch();
      };
    },
  },
  pond: {
    still: true, ground: [{ kind: 'plain', time: 0.4, at: [0, 1.7, 4.0, 3.1], colours: ['#7c6850', '#64543f', '#94805c'] }, { kind: 'water', at: [0, 4.75, 5.4, 2.25], colours: ['#1c3c78', '#102c60', '#2c5c9c'] }], hide: ['mat', 'yut', 'mortars'],
    pair: {
      him: (t, o) => arms(o, [0.5, 1.05, -0.12], [-0.4, 0.86, 0.2], { px: 0.4, pz: -0.2, lean: -0.06 + S(t * 2) * 0.015, hz: -0.2, eyes: t > 0.9 ? 'happy' : 'open' }),
      her: (t, o) => arms(o, [-0.16, 1.2, 0.36], [0.16, 1.2, 0.36], { px: -0.36, pz: -0.1, lean: 0.07 + S(t * 2) * 0.015, hz: 0.24, eyes: t > 0.9 ? 'happy' : 'open', mouth: 'open' }),
    },
    build(k) {
      const y = yard(k), row = k.part('pond_lights', k.root); row.material = k.glow('#ffd070', 2.2); row.castShadow = false;
      const wash = new k.THREE.PointLight(0xffb040, 0, 6.5, 1.2); wash.position.set(-1.1, 1.75, -0.4); k.root.add(wash);
      // the house upside down in the water, broken into lines that slide to and fro
      const m = new k.THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, on: { value: 0 } },
        vertexShader: 'varying vec2 q; void main(){ q = vec2(position.x, -position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float t, on; varying vec2 q;
          float h(float a){ return fract(sin(a * 41.3) * 4375.5); }
          void main(){ float row = floor(q.y / 0.07), far = (row + 0.5) * 0.07;                                      // far: how far from the bank
            if (length(vec2(q.x, q.y - 2.1) / vec2(5.1, 2.1)) > 1.0 || abs(q.x) + q.y > 3.62 || h(row * 3.1 + floor(q.x * 5.0)) > on) discard;
            float x = q.x + (sin(row * 2.3 + t * 2.6) * 0.05 + sin(row * 0.7 - t * 1.7) * 0.07) * (0.5 + far); x = (floor(x / 0.035) + 0.5) * 0.035;
            vec3 gold = vec3(1.37, 0.363, 0.03), pale = vec3(1.82, 0.734, 0.184), wood = vec3(0.18, 0.04, 0.017), c = vec3(-1.0); float bay = 0.9, u = abs(fract(x / bay + 0.5) - 0.5), side = abs(x), post = floor(x / bay + 0.5), low = h(row * 1.3 + post * 7.0 + 2.0);
            if (side < 2.25 && far > 0.12 && far < 0.8) c = u > 0.42 || far < 0.2 ? wood : u < 0.3 && far > 0.3 && far < 0.72 ? pale : gold;
            else if (far >= 0.8 && side < 2.25) { float w = 0.36 - 0.07 * far; if (u < w && low > 0.05 + 0.14 * (far - 0.8)) c = u < w * 0.55 && far < 2.6 ? pale : gold; }
            else if (abs(side - 2.72) < 0.13 && far > 0.15 && far < 0.95 && low > 0.2) c = far < 0.5 ? vec3(0.09, 0.28, 0.75) : vec3(0.95, 0.09, 0.09);   // the lanterns
            if (c.r < 0.0 || h(row * 1.7 + 0.3) < 0.1) discard; gl_FragColor = vec4(c, 1.0); }` });
      const mirror = k.mesh(new k.THREE.PlaneGeometry(9, 8), m); y.add(mirror); mirror.rotation.x = -PI / 2; mirror.position.set(0, 0.05, 2.62); mirror.castShadow = false;
      const reeds = k.many('pond_reed', [[-2.3, 0, 2.62, 0, 1], [-2.55, 0, 2.75, 1, 1.1], [2.15, 0, 2.6, 2, 1], [2.4, 0, 2.75, 3, 0.9], [2.7, 0, 2.7, 4, 1.1], [-2.85, 0, 2.7, 5, 0.9], [-2.0, 0, 2.5, 6, 0.8], [1.85, 0, 2.45, 7, 0.8]], { to: y, fine: true });
      return (s) => {
        row.scale.setScalar(1); row.visible = s.a > 0.06 || s.calm; row.material.color.copy(k.inv('#ffd070')).multiplyScalar(2.2 * s.out * s.span(0, 0.25) + 0.05); wash.intensity = 7 * s.out * s.span(0, 0.35);
        m.uniforms.t.value = s.calm ? 0 : s.now; m.uniforms.on.value = s.out * s.span(0.1, 0.5) * 1.01; reeds.grow(() => s.pop(0.1), (i) => [0, S(s.now * 1.5 + i) * 0.06]);
      };
    },
  },
  rose: {
    ground: { kind: 'plain', time: 0.4, at: [0, 2.4, 4.0, 3.5], colours: ['#d0e0f0', '#b8d0e8', '#ecf4fc'] }, hide: ['mat', 'yut', 'mortars'],
    pair: {
      him: (t, o) => { const g = ease((t - 0.3) / 0.35), back = ease((t - 0.95) / 0.35), p = { px: 0.12 + 0.12 * g * (1 - back), lean: -0.06 * g * (1 - back), hop: t > 1.05 ? Math.abs(S((t - 1.05) * 6)) * 0.05 : 0 }; const give = reach(o, p, mix(-0.4, 0.06, g), mix(1.12, 1.18, g), 2.75); return arms(o, back > 0 ? [mix(give[0], 0.42, back), mix(give[1], 0.84, back), mix(give[2], 0.16, back)] : give, [mix(-0.42, -0.36, g), 0.9, 0.24], { ...p, hy: 0.2, hz: -0.08, eyes: t > 0.6 ? 'happy' : 'open', mouth: t > 0.5 ? 'open' : 'smile' }); },
      her: (t, o) => { const g = ease((t - 0.45) / 0.3), v = ease((t - 0.98) / 0.28), p = { px: -0.08, hop: t > 0.8 ? Math.abs(S((t - 0.8) * 5.6)) * 0.07 : 0 }, hold = reach(o, p, mix(0.3, 0.42, v), 1.08, 2.72), wow = [0.2, 1.52, 0.34]; return arms(o, [mix(-0.2, hold[0], g), mix(1.5, hold[1], g), mix(0.34, hold[2], g)], [mix(wow[0], 0.6, v), mix(wow[1], 1.96, v), mix(wow[2], 0.28, v)], { ...p, hy: -0.2 * (1 - v), hz: -0.08 * v, eyes: t > 0.72 ? 'happy' : 'open', mouth: 'open' }); },
    },
    build(k) {
      const y = yard(k), tree = k.group(y), bulbs = lights(k, tree), star = k.part('rose_star', tree), rose = k.group(), bloom = k.part('rose_flower', rose), v = vee(k); k.part('rose_bouquet', rose); bloom.material = Object.assign(k.couple.woman.legs.material.clone(), { emissive: new k.THREE.Color(0xfff0dc), emissiveIntensity: 0.22 }); k.part('winter_tree', tree); k.part('rose_baubles', tree); star.material = k.glow('#ffd84c', 2); star.castShadow = false; star.position.y = 2.42; tree.position.set(2.25, 0.02, 2.75);
      const lamp = new k.THREE.PointLight(0xffb050, 0, 4); lamp.position.copy(k.at(1.9, 3.6, 1.3)); k.root.add(lamp); const a = new k.THREE.Vector3(), b = new k.THREE.Vector3(), bits = k.dots(80), HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'].flatMap((r, y) => [...r].flatMap((c, x) => (c === 'x' ? [[x - 2, y]] : []))), tints = ['#ff8cb0', '#e84c68', '#ffb0c0'].map(k.inv);
      return (s) => {
        const t = s.a, over = ease((t - 0.62) / 0.3); k.couple.man.arms[0].hand.getWorldPosition(a); k.couple.woman.arms[1].hand.getWorldPosition(b); a.lerp(b, over); rose.position.copy(a); rose.position.y += 0.02; rose.rotation.set(0.1, PI / 4 + S(s.now * 3) * 0.06, mix(-0.12, 0.1, over)); rose.scale.setScalar(Math.max(1e-3, 1.12 * s.pop(0.04)));
        tree.scale.setScalar(Math.max(1e-3, 0.66 * s.pop(0.12))); bulbs(s.calm ? 0 : s.now); star.scale.setScalar(Math.max(1e-3, 1.45 * s.pop(0.3))); star.rotation.y = S(s.now * 2) * 0.35; lamp.intensity = 4 * s.out; v.scale.setScalar(Math.max(1e-3, 1.45 * s.pop(0.95, 0.2)));
        const [x, z] = s.px(a); let n = 0; for (let j = 0; j < 5; j++) { const age = (t - 0.78 - j * 0.18) / 1.1, d = s.dot * (j % 2 ? 1 : 2), on = age > 0 && age < 1 && s.out > 0.9 && !s.calm; for (const [p, q] of HEART) bits.set(n++, Math.round(x + (j - 2) * 10 * s.k + S(age * 6 + j) * 3 * s.k + p * d), Math.round(z + (42 + age * 30) * s.k - q * d), on ? d : 0, tints[j % 3], 1.15); } while (n < bits.n) bits.set(n++, 0, 0, 0); bits.touch();
      };
    },
  },
};
