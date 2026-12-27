// The two of them. Each is a handful of rigid pieces; a pose says where the hands are and how the body leans,
// and the arms are bent to reach. Poses are blended, so every movement is just a list of poses in time.
import * as THREE from 'three';
import { T, DANCE, ease, clamp01 } from '../timeline.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const WAIST = 1.28, NECK = 0.44, SHO = [0.27, 0.28], UP = 0.36, FORE = 0.43, DOWN = V(0, -1, 0);
const KEYS = ['hop', 'kneel', 'bend', 'twist', 'lean', 'hx', 'hy', 'hz', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz', 'yaw', 'side', 'px', 'py', 'pz', 'tipx', 'tipz'];
const BASE = { hop: 0, kneel: 0, bend: 0, twist: 0, lean: 0, hx: 0, hy: 0, hz: 0, lx: 0.44, ly: 0.8, lz: 0.14, rx: -0.44, ry: 0.8, rz: 0.14, yaw: 0, side: 0, px: 0, py: 0, pz: 0, tipx: 0, tipz: 0, eyes: 'open', mouth: 'smile', bills: 0 };
const S = Math.sin; export const both = (x, y, z) => ({ lx: x, ly: y, lz: z, rx: -x, ry: y, rz: z });
const lerp = (a, b, k) => a + (b - a) * k;
const beat = (t, f = 1) => Math.abs(S(t * Math.PI * f));

// o: +1 or -1, the side away from the partner (his right, her left)
export const POSES = {
  stand: (t) => ({ ...both(0.42, 0.82 + S(t * 2) * 0.01, 0.16), hx: S(t * 1.3) * 0.02 }),
  wave: (t, o) => {
    const w = S(t * 9), up = { x: o * (0.8 + w * 0.13), y: 1.98 - Math.abs(w) * 0.03, z: 0.12 }, dn = { x: -o * 0.4, y: 0.84, z: 0.2 };
    const [l, r] = o > 0 ? [up, dn] : [dn, up];
    return { lx: l.x, ly: l.y, lz: l.z, rx: r.x, ry: r.y, rz: r.z, lean: -o * 0.05, hz: -o * 0.08 + w * 0.02, hop: beat(t, 1.1) * 0.035, eyes: 'happy', mouth: 'open' };
  },
  pray: (t) => ({ ...both(0.052, 1.5 + S(t * 1.6) * 0.008, 0.4), bend: 0.05, hx: 0.2, eyes: 'closed' }),
  lookup: (t) => ({ ...both(0.1, 1.24, 0.38), hx: -0.34, bend: -0.05, mouth: 'open' }),
  cheer: (t, o) => { const h = beat(t, 1.7); return { ...both(0.5 + S(t * 11) * 0.06, 1.95 + h * 0.05, 0.12), hop: h * 0.2, hx: -0.14, hz: S(t * 5.3) * 0.06, eyes: 'happy', mouth: 'open' }; },
  back: (t, o) => { const inner = { x: -o * 0.5, y: 0.98, z: 0.05 }, out = { x: o * 0.42, y: 0.82, z: 0.1 }, [l, r] = o > 0 ? [out, inner] : [inner, out]; return { lx: l.x, ly: l.y, lz: l.z, rx: r.x, ry: r.y, rz: r.z, yaw: Math.PI + 0.42, hx: -0.12, hz: -o * 0.1 }; },
  // the New Year bow: hands joined and raised to the brow, down onto the knees, forehead to the hands, and up again
  sebae: (t, o, man) => {
    const raise = ease((t - 0.5) / 0.7), sink = ease((t - 1.1) / 1.1) * (1 - ease((t - 5.0) / 1.0)), fold = ease((t - 2.0) / 0.9) * (1 - ease((t - 4.1) / 0.9)), lower = ease((t - 5.2) / 0.9), nod = ease((t - 6.3) / 0.4) * (1 - ease((t - 7.0) / 0.4));
    const y = lerp(lerp(1.12, 2.0, raise * (1 - lower)), 0, 0), z = lerp(0.42, 0.44, raise);
    const yy = lerp(y - sink * 0.72 * raise * (1 - lower), 0.12, fold), zz = lerp(z, 1.2, fold);
    return { ...both(0.06, yy, zz), kneel: sink, bend: sink * 0.12 + fold * 1.16 + nod * 0.32, hx: raise * 0.12 * (1 - lower) + fold * 0.3 + nod * 0.15, yaw: -0.42 * ease(t / 0.9) * (1 - ease((t - 6.2) / 0.8)), eyes: t > 1.0 && t < 5.4 ? 'closed' : nod > 0.3 ? 'closed' : 'open' };
  },
  ask: (t, o) => ({ ...both(0.13, 1.38 + S(t * 3) * 0.015, 0.6), bend: 0.12, hx: -0.08, hz: -o * 0.12 + S(t * 3) * 0.03, hop: beat(t, 1.5) * 0.03, eyes: 'open' }),
  dance: (t, o) => {
    const b = t * 2.2, bar = Math.floor(b / 4) % 3, h = beat(b, 1), sw = S(b * Math.PI);
    const p = { hop: h * 0.14, twist: sw * 0.22, lean: S(b * Math.PI + 0.4) * 0.12, hz: -sw * 0.14, side: sw * 0.12, eyes: 'happy', mouth: 'open', bills: 1 };
    const arms = [{ lx: 0.55, ly: 1.62 + sw * 0.4, lz: 0.3, rx: -0.55, ry: 1.62 - sw * 0.4, rz: 0.3 }, both(0.5 + h * 0.14, 1.9 + h * 0.12, 0.18), { lx: 0.3 + sw * 0.25, ly: 1.5, lz: 0.5, rx: -0.3 + sw * 0.25, ry: 1.5, rz: 0.5 }];
    const from = arms[(bar + 2) % 3], to = arms[bar], k = b < 4 ? 1 : ease((b % 4) / 0.6);                       // slide from one figure into the next
    for (const q in to) p[q] = lerp(from[q], to[q], k);
    if (bar === 2) p.yaw = ease((b % 4) / 4) * Math.PI * 2 * o;
    return p;
  },
  heart: (t, o) => ({ ...both(0.07, 1.46, 0.35), hx: 0.1 + S(t * 2) * 0.03, hz: -o * 0.16, lean: -o * 0.05 + S(t * 2) * 0.02, bend: 0.06, eyes: 'happy' }),
};

const FILM = [
  { at: -9, pose: 'wave' }, { at: T.pray, pose: 'pray', blend: 0.9 }, { at: T.count - 0.5, pose: 'lookup', blend: 0.6 }, { at: T.fire + 0.1, pose: 'cheer', blend: 0.35 },
  { at: 23.2, pose: 'lookup', blend: 0.5 }, { at: T.thanks, pose: 'wave', blend: 0.6 }, { at: 30, pose: 'heart', blend: 0.6 }, { at: 34, pose: 'wave', blend: 0.6 },
  { at: T.dawn + 0.6, pose: 'back', blend: 1.3 }, { at: T.turn - 0.2, pose: 'stand', blend: 1.2 }, { at: T.bow, pose: 'sebae', blend: 0.45 }, { at: T.ask, pose: 'ask', blend: 0.5 },
];

// px, py, pz move them as one sees it (right, up, nearer); tipz lays them over sideways, tipx forward
// him, her: a pose for one of them, by name or as a function of its own
function sample(seg, t, o, man) { const p = seg[man ? 'him' : 'her'] ?? seg.pose; return { ...BASE, ...(typeof p === 'function' ? p : POSES[p])(Math.max(0, t - (seg.t0 ?? seg.at)), o, man) }; }
function mix(a, b, k) { const p = { eyes: k > 0.5 ? b.eyes : a.eyes, mouth: k > 0.5 ? b.mouth : a.mouth, bills: k > 0.5 ? b.bills : a.bills }; for (const q of KEYS) p[q] = lerp(a[q], b[q], k); return p; }
export function poseAt(list, t, o, man) {
  let i = 0; while (i + 1 < list.length && t >= list[i + 1].at) i++;
  const now = sample(list[i], t, o, man); if (i === 0) return now;
  const k = ease((t - list[i].at) / list[i].blend); if (k >= 1) return now;
  const was = sample(list[i - 1], t, o, man);
  if (was.yaw > Math.PI && now.yaw < 1) was.yaw = was.yaw;                // turn back the way they came
  return mix(was, now, k);
}

class Person {
  constructor(parts, pre, man, height) {
    this.man = man; this.o = man ? -1 : 1;
    const g = () => new THREE.Group(), take = (n) => parts[pre + n];
    this.root = g(); this.root.scale.setScalar(1.06 * height);
    this.body = g(); this.root.add(this.body);
    this.legs = take('legs'); this.lower = g(); this.lower.add(take('lower'));
    this.torso = g(); this.torso.add(take('torso'));
    this.head = g(); this.head.position.y = NECK; this.head.add(take('skin'), take('hair')); this.torso.add(this.head);
    this.legsG = g(); this.legsG.add(this.legs); this.body.add(this.legsG, this.lower, this.torso);
    this.eyes = { open: take('eyes_open'), closed: take('eyes_closed'), happy: take('eyes_happy') };
    this.mouths = { smile: take('mouth_smile'), open: take('mouth_open') };
    for (const m of [...Object.values(this.eyes), ...Object.values(this.mouths)]) { m.castShadow = false; this.head.add(m); }
    this.arms = [1, -1].map((s) => { const k = s > 0 ? 'L' : 'R', up = g(), fore = g(), hand = g(); up.position.set(s * SHO[0], SHO[1], 0); fore.position.y = -UP; hand.position.y = -FORE; up.add(take('uarm' + k), fore); fore.add(take('farm' + k), hand); this.torso.add(up); return { s, up, fore, hand }; });
    this.hair = [];
    if (!man) {
      for (const [n, x, y, z] of [['lockL', 0.33, 0.3, 0.15], ['lockR', -0.33, 0.3, 0.15], ['fall', 0, 0.32, -0.24]]) { const h = g(); h.position.set(x, y, z); h.add(take(n)); this.head.add(h); this.hair.push(h); }
    }
    this.q = new THREE.Quaternion(); this.inv = new THREE.Quaternion(); this.sway = 0;
    this.blink = man ? 1.3 : 2.6;
  }

  fans(bills) {                                                               // three notes fanned out in each hand
    for (const a of this.arms) { a.fan = new THREE.Group(); for (let i = -1; i <= 1; i++) { const b = bills[(i + 1) % 2].clone(); const h = new THREE.Group(); h.rotation.z = i * 0.42; b.position.y += 0.22; b.rotation.z = Math.PI / 2; h.add(b); h.position.z = i * 0.02; a.fan.add(h); } a.fan.visible = false; a.hand.add(a.fan); }
  }

  apply(p, now) {
    const k = p.kneel, w = lerp(WAIST, 0.5, k);
    this.body.position.set(p.side, p.hop, -0.12 * k);
    this.body.rotation.set(p.tipx, p.yaw, p.tipz, 'YXZ');
    this.lower.scale.set(lerp(1, this.man ? 1.12 : 1.34, k), lerp(1, 0.42, k), lerp(1, this.man ? 1.3 : 1.36, k));
    this.legsG.scale.y = 1 - k * 0.9; this.legsG.visible = k < 0.8;
    this.torso.position.y = w; this.torso.rotation.set(p.bend, p.twist, p.lean, 'YXZ');
    this.head.rotation.set(p.hx, p.hy, p.hz);
    this.inv.copy(this.torso.quaternion).invert();
    for (const a of this.arms) {
      const h = a.s > 0 ? V(p.lx, p.ly, p.lz) : V(p.rx, p.ry, p.rz);
      h.y -= w; h.applyQuaternion(this.inv).sub(a.up.position);
      const d = Math.min(UP + FORE - 0.004, Math.max(0.16, h.length())), dir = h.clone().normalize();
      const pole = V(a.s * 0.75, h.y > -0.05 ? -0.35 : -0.9, -0.35); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      const x = (d * d + UP * UP - FORE * FORE) / (2 * d), y = Math.sqrt(Math.max(0, UP * UP - x * x));
      const elbow = dir.clone().multiplyScalar(x).addScaledVector(pole, y), hand = dir.multiplyScalar(d);
      a.up.quaternion.setFromUnitVectors(DOWN, elbow.clone().normalize());
      this.q.setFromUnitVectors(DOWN, hand.sub(elbow).normalize());
      a.fore.quaternion.copy(a.up.quaternion).invert().multiply(this.q);
      if (a.held) for (const h of a.held) if (h.visible) h.quaternion.copy(this.q).invert().multiply(h.userData.tilt);   // stays upright whatever the arm does
      if (a.fan) { a.fan.visible = p.bills > 0.5; if (a.fan.visible) { a.fan.quaternion.copy(this.q).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -a.s * 0.25 + S(now * 9) * 0.12))); } }
    }
    const shut = p.eyes === 'open' && (now + this.blink) % 3.7 < 0.12;
    for (const n in this.eyes) this.eyes[n].visible = n === (shut ? 'closed' : p.eyes);
    for (const n in this.mouths) this.mouths[n].visible = n === p.mouth;
    // hair hangs straight down whatever the head does, a little late
    const pitch = p.bend + p.hx, target = p.twist * 0.5 + p.lean + p.hz + p.side * 0.8; this.sway += (target - this.sway) * 0.12;
    this.hair.forEach((h, i) => { h.rotation.x = -pitch * (i === 2 ? 0.8 : 0.9); h.rotation.z = -(p.lean + p.hz) * 0.8 + (target - this.sway) * 0.6; });
  }
}

export class Couple {
  constructor(parts, scene) {
    this.man = new Person(parts, 'm_', true, 1); this.woman = new Person(parts, 'w_', false, 160 / 175);
    this.man.root.position.set(0.93, 0.09, 2.07); this.woman.root.position.set(2.03, 0.09, 0.97);
    const bills = [parts.bill_green, parts.bill_gold];
    for (const p of [this.man, this.woman]) { p.fans(bills); p.root.rotation.y = Math.PI / 4; scene.add(p.root); }
    this.tmp = V(); this.things = [];
  }
  // something for one of them ('him', 'her') to hold ('L' or 'R', their own left and right) or to wear on the head; it is there only while its scene is on
  hold(who, side, o, tilt = [0, 0, 0]) { const p = who === 'him' ? this.man : this.woman, a = p.arms[side === 'L' ? 0 : 1]; o.userData.tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(...tilt)); (a.held ??= []).push(o); a.hand.add(o); this.own(o); return o; }
  wear(who, o) { (who === 'him' ? this.man : this.woman).head.add(o); this.own(o); return o; }
  own(o) { o.visible = false; this.things.push([this.making, o]); }
  props(key) { if (key === this.shown) return; this.shown = key; for (const [k, o] of this.things) o.visible = k === key; }
  // phase: the film, or one of the scenes after it, with its own clock
  update(t, phase, pt, now, facing) {
    for (const p of [this.man, this.woman]) {
      const lag = p.man ? 0 : 0.07;
      const list = phase === 'cover' ? [{ at: -9, pose: 'wave' }] : phase === 'film' ? FILM : phase === 'year' ? this.year : phase === 'dance' ? [{ at: -9, pose: 'ask' }, { at: 0, pose: 'dance', blend: 0.4 }] : phase === 'end' ? [{ at: -DANCE, pose: 'dance' }, { at: 0, pose: 'heart', blend: 0.6 }] : [{ at: -0.7, pose: 'ask' }];
      const q = poseAt(list, (phase === 'film' ? t : phase === 'cover' ? now : pt) - lag, p.o, p.man);
      const inward = 0.16 * (1 - q.kneel) * Math.max(0, Math.cos(q.yaw));
      p.root.rotation.y = facing - p.o * inward;
      const [x, z] = p.man ? [0.93, 2.07] : [2.03, 0.97]; p.root.position.set(x + (q.px + q.pz) * Math.SQRT1_2, 0.09 + q.py, z + (q.pz - q.px) * Math.SQRT1_2);
      p.apply(q, now);
    }
  }
  hands() { return [this.man, this.woman].map((p) => p.arms[0].hand.getWorldPosition(new THREE.Vector3())); }
  // which of the two is under a point of the picture, if either
  hit(view, x, y) { for (const p of [this.man, this.woman]) { const [a, b] = view.toPx(p.torso.getWorldPosition(this.tmp)), r = 0.9 / view.u; if (Math.abs(a - x) < r * 0.8 && Math.abs(b - y) < r * 1.5) return p; } return null; }
}
