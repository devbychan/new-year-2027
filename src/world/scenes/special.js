// Two scenes of their own: a nap beside a wallaby, and two who come from either side and raise their glasses.
import { both } from '../couple.js';
import { ease } from '../../timeline.js';
const S = Math.sin, CLINK = 1.25;
// side: -1 for him on the left, 1 for her on the right
const meet = (t, side) => {
  const go = ease(t / (CLINK - 0.15)), step = go < 0.98 ? Math.abs(S(t * 8.5)) : 0, up = ease((t - CLINK + 0.42) / 0.36), c = t - CLINK, touch = c > 0 ? Math.exp(-c * 5) * S(c * 26) * 0.05 : 0, glad = c > 0.1 ? Math.abs(S((c - 0.1) * 5.2)) * 0.07 : 0;
  const near = { x: -side * (0.42 + 0.27 * up + touch), y: 1.2 + 0.36 * up, z: 0.42 + 0.14 * up }, far = { x: side * (0.42 + 0.2 * up * (c > 0 ? 1 : 0)), y: 0.86 + (c > 0.1 ? 0.95 * ease((c - 0.1) / 0.3) : S(t * 8.5) * 0.06), z: 0.16 }, [l, r] = side < 0 ? [near, far] : [far, near];
  return { lx: l.x, ly: l.y, lz: l.z, rx: r.x, ry: r.y, rz: r.z, px: side * (1.75 * (1 - go) + 0.08 * go), pz: 0.25, hop: step * 0.09 + glad, lean: S(t * 8.5) * 0.05 * (1 - go), yaw: -side * (0.95 * (1 - go) + 0.22), hz: side * 0.1 * up, eyes: c > 0 ? 'happy' : 'open', mouth: c > -0.1 ? 'open' : 'smile' };
};

export default {
  wallaby: {
    ground: { kind: 'plain', at: [0, 3.2, 3.9, 2.6], colours: ['#b0a860', '#948c4c', '#c8bc7c'] }, hide: ['mat', 'yut', 'mortars'],
    // both asleep on their sides, he behind, she in front
    pair: {
      him: (t, o) => ({ ...both(0.2, 1.36, 0.42), tipz: Math.PI / 2, py: 0.3, px: 1.35, pz: -0.95 + S(t * 2) * 0.004, hx: 0.12, hz: -0.1, eyes: 'closed' }),
      her: (t, o) => ({ ...both(0.2, 1.3, 0.42), tipz: Math.PI / 2, py: 0.4, px: 0.95, pz: 0.3 + S(t * 2 + 1) * 0.004, hx: 0.12, hz: -0.1, eyes: 'closed' }), blend: 0.45,
    },
    build(k) {
      const root = k.group(), body = k.group(root), torso = k.group(body), head = k.group(torso), tail = k.group(torso);
      k.part('wallaby_body', torso); k.part('wallaby_head', head); head.position.set(0.13, 0.86, 0); k.part('wallaby_tail', tail); tail.position.set(-0.16, 0.0, 0);
      const ears = [1, -1].map((s) => { const e = k.part('wallaby_ear', head); e.position.set(-0.03, 0.14, s * 0.062); return e; });
      const arms = [1, -1].map((s) => { const a = k.part('wallaby_arm', torso); a.position.set(0.12, 0.56, s * 0.13); return a; }), legs = [1, -1].map((s) => { const l = k.part('wallaby_leg', body); l.position.set(0.02, 0.42, s * 0.2); return l; });
      const from = k.at(2.7, 3.35), to = k.at(0.35, 4.6), spots = []; for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 2.0 + (i % 5) * 0.42, p = k.at(Math.cos(a) * r * 1.1, 3.5 + Math.sin(a) * r * 0.62); if (Math.abs(p.x) < 4.3 && p.z < 4.3 && p.x < 4.3) spots.push([p.x, 0, p.z, a, 0.8 + (i % 3) * 0.25]); }
      const tufts = k.many('wallaby_tuft', spots, { fine: true }), zz = k.dots(33), white = k.inv('#ffffff'), Z = [[0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 0]], v = new k.THREE.Vector3();
      return (s) => {
        const go = s.calm ? 1 : k.clamp01(s.a / 0.95), hop = go < 1 ? Math.abs(S(go * 3 * Math.PI)) : 0, down = s.calm ? 1 : k.ease((s.a - 1.0) / 0.4), up = 1 - down, look = 0.75 + S(s.now * 1.5) * 0.25;
        root.position.lerpVectors(from, to, go); root.position.y = hop * 0.62; root.scale.setScalar(1.75 * Math.min(1, s.a * 7 + (s.calm ? 1 : 0)) * s.out); root.rotation.y = Math.PI * 1.25 - 0.45 + 0.3 * down;
        torso.position.y = 0.44 * up + 0.24 * down; torso.rotation.z = -(0.5 + hop * 0.2) * up - 0.98 * down; head.rotation.set(0, look * down, (0.5 + hop * 0.15) * up + 1.12 * down);
        tail.rotation.z = (0.45 + hop * 0.55) * up + 1.0 * down + S(s.now * 2.2) * 0.05 * down; for (const [i, a] of arms.entries()) a.rotation.z = 0.35 * up + (1.75 + i * 0.12) * down;
        for (const [i, l] of legs.entries()) { l.position.y = 0.42 * up + 0.2 * down; l.rotation.z = hop * -0.75 * up - 1.75 * down; l.position.x = 0.02 - 0.1 * down; l.rotation.y = down * (i ? 0.16 : -0.05); }
        ears.forEach((e, i) => { const tw = s.a > 1.4 + i * 0.5 && (s.now * 1.3 + i * 0.5) % 1 < 0.16 ? 0.35 : 0; e.rotation.set((i ? -1 : 1) * (0.26 + tw), 0, 0.12); });
        tufts.grow((i) => s.pop(0.02 + (i % 6) * 0.04), (i) => [S(s.now * 1.4 + i) * 0.05, S(s.now * 1.1 + i * 2) * 0.05]);
        let n = 0; for (let j = 0; j < 3; j++) { const age = ((s.a - 0.7) * 0.55 + j / 3) % 1, on = s.a > 0.8 && s.out > 0.9, [x, y] = s.px(v.copy(k.at(-0.35, 2.2, 1.3))), z = Math.round(s.dot * (1 + (age > 0.35))); for (const [a, b] of Z) zz.set(n++, Math.round(x + (age * 16 + S(age * 6) * 3) * s.k + a * z), Math.round(y + age * 34 * s.k - b * z), on && age < 0.85 ? z : 0, white); } zz.touch();
      };
    },
  },
  // from either side of the yard to the middle; the glasses touch, and the candle is lit
  anniversary: {
    light: 'evening', still: true, hide: ['mortars', 'yut'],
    pair: {
      him: (t) => meet(t, -1), her: (t) => meet(t, 1), at: 0, blend: 0.2,
    },
    build(k) {
      const beer = () => { const g = new k.THREE.Group(), b = k.part('anniversary_beer', g), f = k.part('anniversary_foam', g); b.position.y = f.position.y = -0.26; g.scale.setScalar(1.35); g.foam = f; return g; };
      const his = k.hold('him', 'L', beer(), [0, 0, -0.12]), hers = k.hold('her', 'R', beer(), [0, 0, 0.12]);
      const cake = k.group(), one = k.group(cake); k.part('anniversary_cake', cake); k.part('anniversary_one', one); one.position.y = 0.64; cake.position.copy(k.at(0, 4.95)); cake.rotation.y = Math.PI / 4;
      const flame = k.mesh(new k.THREE.OctahedronGeometry(0.07), k.glow('#ffd84c', 2.6)); one.add(flame); flame.castShadow = false;
      const light = new k.THREE.PointLight(0xffb050, 0, 5); light.position.copy(k.at(0, 4.2, 1.7)); k.root.add(light);
      const flags = k.part('anniversary_bunting'), left = k.at(-3.05, 0.6, 3.25); flags.position.copy(left); flags.rotation.y = Math.PI / 4;
      const bits = k.dots(90), colours = ['#ffd84c', '#ff8cb0', '#ffffff', '#fff0b0', '#e84c68'].map(k.inv), HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'].flatMap((r, y) => [...r].flatMap((c, x) => (c === 'x' ? [[x - 2, y]] : []))), v = new k.THREE.Vector3();
      let rang = false;
      return (s) => {
        const c = s.a - CLINK; if (c > 0 && c < 0.2 && !rang) { k.sound.bell(1568, 0.09); rang = true; } if (c < 0) rang = false;
        for (const g of [his, hers]) { g.scale.setScalar(1.35 * s.pop(0.05)); g.foam.scale.y = 1 + (c > 0 ? 0.5 * Math.exp(-c * 2.5) * Math.abs(S(c * 9)) : 0); }
        flags.scale.set(6.1 * s.pop(0.1, 0.5), 1.5 * s.pop(0.1), 1.5); cake.scale.setScalar(1.3 * s.pop(0.5)); one.scale.setScalar(1.3 * s.pop(CLINK - 0.1));
        const lit = s.span(CLINK + 0.15, CLINK + 0.35) * s.out; flame.position.set(S(s.now * 13) * 0.008, 0.53, 0); flame.scale.set(lit, lit * (1.75 + S(s.now * 17) * 0.2), lit); light.intensity = 9 * lit * (1 + S(s.now * 11) * 0.06);
        // foam and little hearts from where the glasses touch
        const [x, y] = s.px(v.copy(k.at(-0.03, 2.9, 2.15))); let n = 0;
        for (let i = 0; i < 26; i++) { const a = i * 2.4, q = c / 0.8, d = (10 + (i % 5) * 5) * s.k * (1 - (1 - q) ** 2); bits.set(n++, Math.round(x + Math.cos(a) * d), Math.round(y + Math.abs(Math.sin(a)) * d * 1.1 - q * q * 16 * s.k), q > 0 && q < 1 ? s.dot * (i % 3 ? 1 : 2) : 0, colours[i % 4]); }
        for (let j = 0; j < 4; j++) { const age = (c - 0.12 - j * 0.28) / 1.5, z = s.dot * (j % 2 ? 2 : 3), on = age > 0 && age < 1 && s.out > 0.9; for (const [a, b] of HEART) bits.set(n++, Math.round(x + (j - 1.5) * 15 * s.k + S(age * 7 + j) * 3 * s.k + a * z), Math.round(y + (27 + age * 26) * s.k - b * z), on ? z : 0, colours[j % 2 ? 1 : 4], 1.15); }
        bits.touch();
      };
    },
  },
};

