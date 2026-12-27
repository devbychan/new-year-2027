// Autumn: a mat by the river at sunset, the capybara in its hut, two rental bikes, a cup of skewers, a night of stars,
// dawn redwoods by a pond, a viewing deck over the river, a tennis court.
import { both } from '../couple.js';
import { ease, clamp01 } from '../../timeline.js';
const S = Math.sin, C = Math.cos, Q = Math.PI / 4, HALF = Math.PI / 2, mixTo = (a, b, k) => a + (b - a) * k;
// where each of them has to be moved so as to stand at (r, f); o is -1 for him, 1 for her
const go = (o, r, f) => ({ px: r - (o < 0 ? -0.806 : 0.75), pz: f - 2.121 });
const hands = (l, r) => ({ lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] });
// the inner hand is the one toward the partner: his left, her right
const arms = (o, inner, outer) => (o < 0 ? hands(inner, [-outer[0], outer[1], outer[2]]) : hands(outer, [-inner[0], inner[1], inner[2]]));
const put = (k, x, r, f, y = 0, turn = 0) => { x.position.copy(k.at(r, f, y)); x.rotation.y = Q + turn; return x; };
const raise = (k, y) => { for (const p of [k.couple.man, k.couple.woman]) p.root.position.y += y; };
// far away: no outline, no shadow
const far = (x) => { x.traverse((m) => { if (m.isMesh) { m.layers.set(3); m.castShadow = m.receiveShadow = false; } }); return x; };
const fine = (m) => { m.layers.set(3); m.castShadow = false; return m; };
// a part drawn without light, in the colours written with shine() in autumn.py
const lit = (k, name, to, gain = 2) => { const m = k.part(name, to); m.material = new k.THREE.MeshBasicMaterial({ vertexColors: true, side: k.THREE.DoubleSide, color: new k.THREE.Color(gain, gain, gain) }); m.castShadow = m.receiveShadow = false; return m; };

// the beaten earth again where the straw mat lay, or where grass would grow through what is put there
const earth = (r, f, w, h) => ({ kind: 'plain', at: [r, f, w, h], box: true, time: 0.04, colours: ['#c8925f', '#c28c5a', '#cc9866'] });
const paler = (m, by) => { m.material = m.material.clone(); m.material.color.setScalar(by); return m; };

// ---------------------------------------------------------------- how they sit, ride, swing
const RIDE = 0.45, PATH = [-0.15, 2.4], GAP = 2.5, WAY = 1.6, BIKE = 1.22;                 // which way they ride, from where, how far apart, how far
const spot = (o, g) => { const d = g * WAY - (o < 0 ? GAP : 0); return [PATH[0] + d * C(RIDE), PATH[1] + d * S(RIDE), g * WAY]; };
const along = (a) => { const t = clamp01(a / 2.05); return t * 0.8 + ease(t) * 0.2; };
const rider = (t, o) => { const [r, f] = spot(o, along(t)), sw = S(t * 8 + o) * 0.02; return { ...go(o, r - 0.29 * C(RIDE), f - 0.29 * S(RIDE)), ...both(0.24, 0.44, 0.44), kneel: 0.88, yaw: HALF - RIDE, bend: 0.16, lean: sw, hy: o < 0 ? -0.35 : -0.42, hx: -0.1, hz: sw * 2, eyes: o < 0 ? 'happy' : 'open', mouth: o < 0 ? 'smile' : 'open' }; };

const HIT = 0.44, SWAP = 0.5;                                                     // she hits first, then he, and so on
const swing = (t, first) => { const d = ((((t - first) % (SWAP * 2)) + SWAP * 3) % (SWAP * 2)) - SWAP; return -1 + 2 * ease((d + 0.11) / 0.24) - 2 * ease((d - 0.2) / 0.26); };
const tennis = (t, o) => {
  const s = swing(t, o < 0 ? HIT + SWAP : HIT), back = [-0.72, 1.12, -0.12], mid = [-0.56, 1.18, 0.5], end = [0.2, 1.62, 0.5], a = s < 0 ? back.map((v, i) => mixTo(v, mid[i], s + 1)) : mid.map((v, i) => mixTo(v, end[i], s));
  return { ...go(o, o < 0 ? -1.5 : 1.42, o < 0 ? 3.45 : 1.2), ...hands([0.42, 1.15 - s * 0.1, 0.36 - s * 0.2], a), yaw: o < 0 ? 1.62 : -0.5, twist: 0.32 * s, hop: 0.07 * Math.max(0, 1 - Math.abs(s) * 1.6) + Math.abs(S(t * 7)) * 0.025, hy: o < 0 ? -0.62 - 0.25 * s : 0.12 - 0.25 * s, bend: 0.08, eyes: 'open', mouth: Math.abs(s) < 0.8 ? 'open' : 'smile' };
};

// The river in the front corner of the yard, in flat colours like the far one: long ripples, a road of light, her red skirt mirrored; and where it runs over the edge.
const VS = 'varying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position, 1.0); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }', HASH = 'float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.55); }';
const water = (k, near) => {
  const { THREE } = k, c = (h) => ({ value: k.inv(h) }), U = { t: { value: 0 }, on: { value: 0 }, bit: { value: 0.04 }, a: c('#f2a468'), b: c('#d08464'), d: c('#94647a'), l: c('#ffc88c'), g: c('#fff0c0'), red: c('#c84450') };
  const flat = (points, faces, fs) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(points.flatMap((v) => v.toArray()), 3)); g.setIndex(faces); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: VS, fragmentShader: 'uniform float t, on, bit; uniform vec3 a, b, d, l, g, red; varying vec3 w; ' + HASH + fs })); m.layers.set(1); m.frustumCulled = false; k.root.add(m); return m; };
  const E = 4.54, top = 0.055, left = new THREE.Vector3(near * Math.SQRT2 - E, top, E), right = new THREE.Vector3(E, top, near * Math.SQRT2 - E), tip = new THREE.Vector3(E, top, E), down = (v) => v.clone().setY(-1.9);
  flat([left, right, tip], [0, 1, 2], `void main(){ vec2 q = vec2(w.x - w.z, w.x + w.z) * 0.70711; q = floor(q / vec2(bit, bit * 2.0)) * vec2(bit, bit * 2.0); float row = floor(q.y / (bit * 2.0)), into = q.y - ${near.toFixed(2)}; if (into > on * 4.0 + h(floor(q * 4.0)) * 0.3 - 0.3) discard;
    float s = q.x + t * (0.12 + 0.2 * h(vec2(row, 1.0))) + 9.0 * h(vec2(row, 2.0)), n = h(vec2(floor(s / 0.42), row)), wave = sin(q.x * 0.9 + q.y * 3.1 + sin(q.x * 2.3 + t) * 0.6 - t * 0.7), road = 1.0 - smoothstep(0.25, 1.1, abs(q.x + 0.75 + sin(q.y * 7.0 + t * 1.5) * 0.12));
    vec3 c = n + wave * 0.16 < 0.2 ? b : n + road * 0.3 > 0.86 ? l : a; if (n + wave * 0.2 < 0.03) c = d; if (road > 0.5 && n > 0.62) c = g; if (into < 0.26 && n < 0.75) c = b;
    if (abs(q.x - 0.78 + sin(q.y * 16.0 + t * 2.0) * 0.07) < 0.46 - into * 0.12 && into > 0.4 && into < 1.25 && n > into * 0.55) c = mix(red, b, 0.15);
    gl_FragColor = vec4(c, 0.0); }`);
  // over the edge: a lip of water all along, and a few thin streams that fall further
  flat([left, tip, right, down(left), down(tip), down(right)], [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4], `void main(){ bool side = w.x > ${(E - 0.02).toFixed(2)}; float u = side ? w.z : w.x, c = floor(u / (bit * 1.42 * 2.0)), y = floor((${top.toFixed(3)} - w.y) / bit) * bit, n = h(vec2(c, side ? 3.0 : 5.0)), m = h(vec2(floor(c / 4.0), side ? 7.0 : 8.0)), edge = (w.x + w.z) * 0.70711 - ${near.toFixed(2)};
    float end = (0.16 + 0.16 * n + (m > 0.62 ? 0.5 + 0.7 * n : 0.0)) * on * smoothstep(0.0, 0.3, edge); if (y > end) discard; if (m > 0.62 && y > 0.4 && h(vec2(c, floor((y - t * 1.6) / (bit * 3.0)))) < (y - 0.3) * 0.75) discard;
    float f = fract(y * 1.1 - t * 1.7 + n * 7.0); vec3 q = y < bit * 1.5 ? l : f < 0.2 ? l : f > 0.7 ? b : a; gl_FragColor = vec4(side ? mix(q, d, 0.22) : q, 0.0); }`);
  return U;
};

const FULL = 1.0;                                       // when the cup of sticks is full
export default {
  // a mat in the river park, the tall golden tower against the sunset, and she takes a picture of it
  picnic: {
    light: 'sunset', hide: ['mat', 'yut', 'mortars', 'flowers'],
    ground: earth(0, 2.92, 2.42, 1.98),
    pair: {
      him: (t, o) => ({ ...go(o, -1.0, 2.5), ...hands([0.2, 0.46, 0.42], [-0.3, 0.44, 0.36]), kneel: 1, yaw: 0.3, hy: 0.25, hx: -0.16, hz: 0.08 + S(t * 2) * 0.02, lean: -0.04, eyes: t > 0.95 ? 'happy' : 'open', mouth: 'smile' }),
      her: (t, o) => { const up = ease((t - 0.3) / 0.35); return { ...go(o, 0.52, 2.55), ...hands([0.24, 0.5, 0.36], [-0.4 - 0.04 * up, 0.6 + 0.78 * up, 0.42 + 0.06 * up]), kneel: 1, yaw: 0.5 + 1.75 * up, hx: -0.2 * up, hz: -0.08 * up }; },
    },
    build(k) {
      const back = put(k, k.group(), 5.35, -7.4, -3.3); k.part('picnic_city', back); const tower = k.part('picnic_tower', back); far(back);
      const mat = put(k, k.part('picnic_mat'), 0, 3.3, 0.03), things = [['picnic_bag', 1.72, 2.95, 1.1, -0.35, 0.2], ['picnic_tray', -0.3, 4.05, 1.15, 0.12, 0.26], ['picnic_cup', -1.3, 3.9, 1.15, 0, 0.3], ['picnic_cup', 0.62, 4.1, 1.15, 0.4, 0.34]].map(([n, r, f, z, turn, d]) => { const m = put(k, k.part(n), r, f, 0.06, turn); m.z = z; m.d = d; return m; });
      const phone = new k.THREE.Group(); k.part('picnic_phone', phone).position.y = 0.16; lit(k, 'picnic_screen', phone, 2.4).position.y = 0.16; k.hold('her', 'R', phone, [0.18, 0, 0]);
      const flash = k.dots(13), white = k.inv('#ffffff'), v = new k.THREE.Vector3(); let shot = false;
      return (s) => {
        back.scale.set(1, Math.max(1e-3, s.pop(0.02, 0.5)), 1); tower.scale.setScalar(Math.max(1e-3, s.pop(0.08, 0.5))); mat.scale.setScalar(Math.max(1e-3, s.pop(0, 0.4)));
        for (const m of things) { const p = s.pop(m.d); m.scale.setScalar(Math.max(1e-3, m.z * p)); }
        phone.scale.setScalar(Math.max(1e-3, s.pop(0.15)));
        // the shutter: a small star of light at the lens
        const c = s.a - 1.05, on = c > 0 && c < 0.24 && !s.calm; if (on && !shot) { k.sound.tone(2300, 0.02, 0.05, { type: 'triangle', to: 1500 }); shot = true; } if (c < 0) shot = false;
        const [x, y] = s.px(phone.getWorldPosition(v)), big = c < 0.12 ? 3 : 2; for (let i = 0; i < 13; i++) { const arm = (i + 3) >> 2, q = (i - 1) & 3, d = i ? arm * s.dot * big * 0.9 : 0; flash.set(i, Math.round(x + [1, -1, 0, 0][q] * d), Math.round(y + 7 * s.k + [0, 0, 1, -1][q] * d), on ? Math.max(1, big + 1 - arm) * s.dot : 0, white, 1.6); } flash.touch();
      };
    },
  },
  // out of the red light of its hut comes a calm, square-nosed animal, sits down, and lets a persimmon land on its head
  capybara: {
    hide: ['mat', 'yut', 'mortars', 'sheep', 'flowers'],
    ground: { kind: 'plain', at: [0.55, 3.0, 3.0, 1.95], time: 0.3, colours: ['#d8c4a0', '#d0b890', '#e2d2b0'] },
    pair: {
      him: (t, o) => ({ ...go(o, -2.05, 1.95), ...arms(o, [0.5, 1.0, 0.36], [0.4, 0.84, 0.18]), yaw: 0.34, hy: 0.2, hz: -0.06 + S(t * 3) * 0.02, hx: 0.1, hop: Math.abs(S(t * 4.5)) * 0.02, eyes: 'happy', mouth: 'smile' }),
      her: (t, o) => { const w = S(t * 11); return { ...go(o, -0.85, 1.85), ...arms(o, [0.36, 0.9, 0.24], [0.72 + w * 0.14, 2.02, 0.34]), yaw: 0.2, hy: 0.16, hz: -0.1 + w * 0.02, hx: 0.08, lean: -0.05, hop: Math.abs(S(t * 5)) * 0.045, eyes: 'open', mouth: 'open' }; },
    },
    build(k) {
      const hut = put(k, k.group(), 1.62, 1.6, 0.02, -0.1); k.part('capybara_hut', hut); lit(k, 'capybara_glow', hut);
      const light = new k.THREE.PointLight(0xff4a28, 0, 4.2); light.position.copy(k.at(1.6, 2.6, 0.75)); k.root.add(light);
      const spots = Array.from({ length: 20 }, (_, i) => { const a = i * 2.4, r = 0.35 + (i % 7) * 0.2, p = k.at(1.1 + C(a) * r * 1.2, 3.1 + S(a) * r * 0.8, 0.03); return [p.x, p.y, p.z, a, 0.85 + (i % 3) * 0.25]; }), straw = k.many('capybara_straw', spots, { fine: true });
      const it = k.group(), body = k.group(it), head = k.group(body); paler(k.part('capybara_body', body), 1.3); paler(k.part('capybara_head', head), 1.3); head.position.set(0.86, 0.24, 0); head.scale.setScalar(1.18);
      const ears = [1, -1].map((z) => { const e = k.part('capybara_ear', head); e.position.set(-0.03, 0.25, z * 0.135); return e; }), eyes = [1, -1].map((z) => { const g = k.group(head), e = k.part('capybara_eye', g), l = k.part('capybara_lid', g); g.position.set(0.17, 0.165, z * 0.196); if (z < 0) g.rotation.y = Math.PI; g.lid = l; g.eye = e; return g; });
      const front = [1, -1].map((z) => { const l = k.part('capybara_leg', it); l.z = z; return l; }), hind = [1, -1].map((z) => { const l = k.part('capybara_thigh', body); l.position.set(0.02, -0.03, z * 0.2); return l; }), fruit = k.part('capybara_fruit', head);
      const LAND = 1.3; let fell = false;
      return (s) => {
        hut.scale.setScalar(Math.max(1e-3, 1.12 * s.pop(0, 0.36))); light.intensity = 26 * s.out * s.span(0.05, 0.3) * (1 + S(s.now * 9) * 0.05); straw.grow((i) => s.pop(0.1 + (i % 6) * 0.04));
        const w = s.calm ? 1 : clamp01((s.a - 0.12) / 0.78), sit = s.calm ? 1 : s.span(0.86, 1.14), step = w > 0 && w < 1 ? 1 : 0, ph = w * 13, e = mixTo(w, ease(w), 0.5);
        it.position.copy(k.at(mixTo(1.6, 1.15, e), mixTo(1.8, 3.75, e), 0.03)); it.rotation.y = Q - mixTo(1.7, 2.32, ease((w - 0.25) / 0.75)); it.scale.setScalar(1.36 * (s.calm ? 1 : clamp01(s.a * 8)) * Math.max(1e-3, s.out));
        const tilt = 0.4 * sit, hip = 0.4 - 0.14 * sit; body.position.y = hip + Math.abs(S(ph)) * 0.025 * step; body.rotation.set(S(ph) * 0.05 * step, 0, tilt);
        front.forEach((l, i) => { l.position.set(0.62 * C(tilt) + 0.02, body.position.y + 0.62 * S(tilt) - 0.03, l.z * 0.19); l.rotation.z = S(ph + i * Math.PI) * 0.42 * step; l.scale.y = mixTo(1, 1.3, sit); });
        hind.forEach((l, i) => { l.rotation.z = -tilt + S(ph + (1 - i) * Math.PI) * 0.4 * step + 0.95 * sit; });
        const c = s.a - LAND, hit = c > 0 ? Math.exp(-c * 9) * S(c * 24) : 0; if (c > 0 && c < 0.2 && !fell) { k.sound.tone(190, 0.05, 0.1, { type: 'triangle', to: 120 }); fell = true; } if (c < 0) fell = false;
        head.rotation.set(0, 0.32 * sit * s.span(0.95, 1.3), -tilt + S(ph * 2) * 0.03 * step - hit * 0.12 + S(s.now * 1.6) * 0.015);
        const drop = s.calm ? 0 : Math.max(0, -c / 0.34), land = drop > 0 ? drop * drop * 2.4 : Math.max(0, S(clamp01(c / 0.2) * Math.PI)) * 0.1; fruit.position.set(0.1, 0.255 + land, 0); fruit.visible = drop < 1; fruit.scale.setScalar(1.05);
        const shut = (s.a > 0.5 && s.a < 0.62) || (c > 0.12 && c < 0.42); for (const g of eyes) { g.eye.scale.set(shut ? 1.25 : 1, shut ? 0.34 : 1, 1); g.eye.position.y = shut ? -0.02 : 0; g.lid.visible = !shut; }
        ears.forEach((x, i) => { const tw = (s.now * 1.7 + i * 0.37) % 1 < 0.18 && s.a > 0.9 ? 0.45 : 0; x.rotation.set((i ? -1 : 1) * (0.25 + tw), i ? -0.5 : 0.5, 0.1); });
      };
    },
  },
  // the city's green and white bikes, one behind the other, across the yard in the evening
  bikes: {
    light: 'evening', hide: ['mat', 'yut', 'mortars', 'sheep', 'flowers'], ground: earth(0, 2.12, 1.95, 1.2),
    pair: { both: rider, at: 0, blend: 0.24 },
    build(k) {
      const Z = BIKE, make = (his) => {
        const g = k.group(), b = { g }; paler(k.part('bikes_frame', g), 1.7); paler(k.part('bikes_basket', g), 1.4);
        b.wheels = [-0.56, 0.58].map((x) => { const w = k.group(g); w.position.set(x, 0.42, 0); paler(k.part('bikes_wheel', w), 1.4); fine(k.part('bikes_spokes', w)); return w; });
        b.crank = k.part('bikes_crank', g); b.crank.position.set(-0.1, 0.38, 0);
        b.legs = [1, -1].map((z) => { const up = his ? k.part('bikes_thigh', g) : k.group(g), low = k.part(his ? 'bikes_shin' : 'bikes_sock', g); return { z, up, low }; });
        const lamp = k.mesh(new k.THREE.SphereGeometry(0.07, 8, 6), k.glow('#fff0b0', 2.8)); lamp.castShadow = false; g.add(lamp); lamp.position.set(0.7, 0.8, 0); return b;
      }, his = make(true), hers = make(false), light = new k.THREE.PointLight(0xffe0a0, 0, 4); k.root.add(light);
      const beam = k.dots(60), warm = k.inv('#ffe8a8'), v = new k.THREE.Vector3(), LEN = 0.42;
      return (s) => {
        const a = s.calm ? 1.1 : s.a, d = along(a); let n = 0;
        [[his, -1, 0], [hers, 1, 0.05]].forEach(([b, o, wait], j) => {
          const [r, f, run] = spot(o, d), turn = -run / (0.42 * Z) - j, pop = Math.max(1e-3, s.pop(wait, 0.3)), ahead = (x) => [r + x * C(RIDE), f + x * S(RIDE)]; b.g.position.copy(k.at(r, f, 0.03)); b.g.rotation.y = Q - RIDE; b.g.scale.setScalar(Z * pop);
          for (const w of b.wheels) w.rotation.z = turn; const c = turn * 0.62; b.crank.rotation.z = c;
          for (const l of b.legs) { const px = -0.1 + C(c) * 0.16 * l.z, py = 0.38 + S(c) * 0.16 * l.z + 0.44 * 0.12, hx = -0.2, hy = 1.12, dx = px - hx, dy = py + 0.36 * 0.1 - hy, L = Math.min(LEN * 1.98, Math.hypot(dx, dy)), up = Math.atan2(dx, -dy) + Math.acos(Math.min(1, L / (2 * LEN))), kx = hx + S(up) * LEN, ky = hy - C(up) * LEN; l.up.position.set(hx, hy, l.z * 0.13); l.up.rotation.z = up; l.low.position.set(kx, ky, l.z * 0.13); l.low.rotation.z = Math.atan2(px - kx, ky - py); }
          if (j) { light.position.copy(k.at(...ahead(1.5), 0.7)); light.intensity = 5 * s.out * s.span(0.05, 0.3); }
          // dust in the beam of the lamp
          for (let i = 0; i < 30; i++) { const u = ((i * 0.618 + s.now * 0.25) % 1), [x, y] = s.px(v.copy(k.at(...ahead(0.95 + u * 1.1), 0.98 - u * 0.45 + (((i * 7) % 11) / 10 - 0.5) * u * 0.6))); beam.set(n++, Math.round(x), Math.round(y), s.out > 0.9 && s.a > 0.2 && (i + Math.floor(s.now * 8)) % 3 ? s.dot : 0, warm, 1.3 - u * 0.5); }
        }); beam.touch(); if (s.calm) for (const p of [k.couple.man, k.couple.woman]) { const [r, f] = spot(p.o, d); p.root.position.copy(k.at(r - 0.29 * C(RIDE), f - 0.29 * S(RIDE), 0.09)); }
        raise(k, 1.04 * s.pop(0, 0.24)); const lap = k.couple.woman.lower.scale; lap.x *= 0.86; lap.z *= 0.92;
      };
    },
  },
  // the river takes the colour of the sky; towers on the far bank, a train on the green bridge
  river: {
    light: 'sunset', hide: ['mat', 'yut', 'mortars', 'flowers'],
    ground: { kind: 'water', at: [0, 5.35, 7, 2.35], box: true, time: 0.5, colours: ['#d09878', '#b07c74', '#ffdca8'], shine: 1.25 },
    pair: {
      him: (t, o) => ({ ...go(o, -0.42, 2.3), ...arms(o, [0.7, 1.12, 0.3], [0.4, 0.84, 0.16]), yaw: 0.12, hz: -0.1 + S(t * 1.8) * 0.02, hx: 0.04, hy: 0.16, lean: -0.03, eyes: t > 1.1 ? 'happy' : 'open' }),
      her: (t, o) => ({ ...go(o, 0.78, 3.12), ...hands([0.13, 0.86, 0.46], [-0.1, 0.88, 0.48]), kneel: 0.46, yaw: 0.14, hz: 0.07 + S(t * 1.8 + 1) * 0.02, hy: -0.1, bend: 0.06, eyes: 'open', mouth: 'smile' }),
    },
    build(k) {
      const back = put(k, k.group(), 0, -7.2, -3.35); k.part('river_far', back); lit(k, 'river_water', back); const flats = k.part('river_flats', back), bridge = k.group(back); k.part('river_bridge', bridge); const train = paler(k.part('river_train', bridge), 1.5); flats.position.set(-4.35, 0, -4.35); bridge.position.set(2.7, 0.95, -2.2); bridge.rotation.y = 0.06; far(back);
      const wall = put(k, k.part('river_wall'), 0, 2.98, 0.0);
      const near = water(k, 3.12);
      const glint = k.dots(70), gold = ['#fff0b0', '#ffd080', '#ffb868'].map(k.inv), v = new k.THREE.Vector3();
      return (s) => {
        const p = Math.max(1e-3, s.pop(0, 0.45)); back.scale.set(1, p, p); flats.scale.set(1, Math.max(1e-3, s.pop(0.08, 0.5)), 1); wall.scale.set(1, Math.max(1e-3, s.pop(0.05)), 1); train.position.set(4.3 - (s.calm ? 1.2 : s.a) * 1.5, 0.03, -0.28);
        near.t.value = s.calm ? 0 : s.now; near.on.value = s.calm ? s.out : ease((s.a - 0.05) / 0.5) * s.out; near.bit.value = k.view.u;
        for (let i = 0; i < 70; i++) { const r = ((i * 0.618) % 1) * 2 - 1, f = 3.5 + ((i * 0.377) % 1) * 2.6, on = Math.abs(r * 3) < 6 - f && S(s.now * 3 + i * 2.1) > 0.35 && s.out > 0.9 && s.a > 0.35 && f + 0.4 < 6.2, [x, y] = s.px(v.copy(k.at(r * 3 + S(s.now + i) * 0.08, f, 0.06))); glint.set(i, Math.round(x), Math.round(y), on ? s.dot * (i % 4 ? 1 : 2) : 0, gold[i % 3], 1.25); } glint.touch();
      };
    },
  },
  // one empty stick after another, quicker and quicker, until the cup is full; then a little party
  skewers: {
    hide: ['yut', 'mortars', 'flowers'],
    pair: {
      him: (t, o) => { const l = ease((t - 0.5) / 0.4), j = S(t * 17) * 0.025 * l, up = ease((t - FULL) / 0.2), w = S(t * 14) * 0.06 * up; return { ...go(o, -0.72, 2.6), ...arms(o, [0.5, 1.0, 0.5], [0.24 + 0.3 * up + w, 1.08 + 0.98 * up, 0.38 - 0.2 * up]), yaw: 0.3, lean: -0.08 - 0.03 * l, bend: 0.05 + j, hz: -0.16 * l + j, hx: -0.06 * l, hop: Math.abs(j) * 1.2 + up * Math.abs(S((t - FULL) * 8)) * 0.1, eyes: l > 0.3 ? 'happy' : 'open', mouth: l > 0.1 ? 'open' : 'smile' }; },
      her: (t, o) => { const c = t - FULL, glad = c > 0 ? Math.abs(S(c * 8 + 0.5)) * 0.08 : 0; return { ...go(o, 0.55, 2.8), ...hands([0.46, 0.86, 0.6], [-0.46, 0.86, 0.6]), bend: 0.08, yaw: -0.06, hx: -0.16, hz: 0.06, hop: glad, eyes: c > 0 ? 'happy' : 'open', mouth: t > 0.5 ? 'open' : 'smile' }; },
    },
    build(k) {
      const N = 22, BIG = 1.1, cup = put(k, k.group(), 0.55, 3.86, 0.05, 0.1); k.part('skewers_cup', cup);
      const sticks = Array.from({ length: N }, (_, i) => { const a = i * 2.4 + 0.6, lean = 0.1 + ((i * 7) % 8) * 0.046, m = fine(lit(k, 'skewers_stick', cup)), dir = new k.THREE.Vector3(S(a) * S(lean), C(lean), C(a) * S(lean)); m.quaternion.setFromUnitVectors(new k.THREE.Vector3(0, 1, 0), dir); m.scale.set(1.15, 1.12, 1.15); m.dir = dir; m.home = new k.THREE.Vector3(-S(a) * 0.09, 0.14 + ((i * 5) % 7) * 0.03, -C(a) * 0.09); m.t = 0.2 + (FULL - 0.22) * (i / (N - 1)) ** 0.58; return m; });
      const puff = k.dots(24), bits = ['#ffffff', '#ffd84c', '#ffc89c'].map(k.inv), v = new k.THREE.Vector3(), paper = k.dots(96), tints = ['#e83440', '#ffe23c', '#4c98cc', '#ffffff', '#ff8cb0', '#3c9c94'].map(k.inv); const cones = [-1, 1].map((side) => put(k, k.part('skewers_popper'), side * 2.2, 3.35, 0.06)); let last = 0, rang = false;
      return (s) => {
        const p = BIG * Math.max(1e-3, s.pop(0.02)); let shake = 0, count = 0;
        for (const m of sticks) { const u = s.calm ? 1 : clamp01((s.a - m.t + 0.17) / 0.17), c = s.a - m.t; m.visible = u > 0; m.position.copy(m.home).addScaledVector(m.dir, (1 - u * u) * 2.2 + (c > 0 && !s.calm ? Math.abs(S(c * 22)) * 0.07 * Math.exp(-c * 11) : 0)); if (c > 0) { count++; if (!s.calm) shake += Math.exp(-c * 16) * 0.05; } }
        if (count > last && count - last < 4 && !s.calm) k.sound.tone(900 + count * 45, 0.025, 0.05, { type: 'triangle', to: 600 }); last = count;
        cup.scale.set(p * (1 + shake * 0.6), p * (1 - shake), p * (1 + shake * 0.6));
        const c = s.a - FULL, [x, y] = s.px(v.copy(k.at(0.5, 3.4, 1.9))); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.28, q = c / 0.42, d = (34 + (i % 3) * 7) * s.k * (1 - (1 - q) ** 2); puff.set(i, Math.round(x + C(a) * d), Math.round(y + S(a) * d * 0.9), q > 0.35 && q < 1 && !s.calm ? s.dot * (q < 0.7 ? 2 : 1) : 0, bits[i % 3], 1.3); } puff.touch();
        // paper from both sides, over the two of them and never across their faces
        if (c > 0 && c < 0.2 && !rang && !s.calm) { k.sound.sparkle?.(0.05); rang = true; } if (c < 0) rang = false;
        cones.forEach((o, i) => { const side = i ? 1 : -1, kick = c > 0 && !s.calm ? Math.exp(-c * 7) : 0; o.rotation.set(0, Q, side * (0.42 + 0.12 * kick), 'YXZ'); o.scale.setScalar(1.15 * s.pop(0.12 + i * 0.08) * (1 - 0.2 * kick)); });
        const from = [-1, 1].map((side) => s.px(v.copy(k.at(side * 1.75, 3.35, 1.0))).slice(0, 2)), faces = [[-0.72, 2.6], [0.55, 2.8]].map(([r, f]) => s.px(v.copy(k.at(r, f, 1.85))).slice(0, 2)), t = s.calm ? 0.55 : c;
        for (let i = 0; i < 96; i++) {
          const side = i % 2, q = t - (i % 5) * 0.03, pull = 1 - Math.exp(-q * 5), px = from[side][0] + ((side ? -1 : 1) * ((i * 7) % 13 - 2.5) * 5.2 * pull + S(q * 8 + i) * 2.5) * s.k, py = from[side][1] + ((22 + ((i * 11) % 17) * 4.4) * pull - 46 * q * q) * s.k;
          const clear = faces.every(([a, b]) => Math.hypot(px - a, py - b) > 14 * s.k); paper.set(i, Math.round(px), Math.round(py), q > 0 && clear && s.out > 0.9 ? s.dot * (i % 4 ? 2 : 3) : 0, tints[(i * 5 + (i >> 2)) % 6], 1.05);
        }
        paper.touch();
      };
    },
  },
  // night, and more stars than one can count
  stars: {
    light: 'evening', still: true, hide: ['mat', 'yut', 'mortars', 'flowers'],
    ground: [{ kind: 'field', at: [0, 0, 8, 8], box: true, delay: 0.12, time: 0.4, colours: ['#2c4038', '#1e2c30', '#3c5448'] }, { kind: 'plain', at: [0, 1.45, 3.3, 2.6], delay: 0.12, time: 0.4, colours: ['#4c3c40', '#40323c', '#58464a'] }],
    pair: {
      him: (t, o) => ({ ...go(o, -0.42, 2.75), ...arms(o, [0.5, 1.02, -0.02], [0.4, 0.84, 0.12]), yaw: Math.PI + 0.12, hx: -0.16 + S(t * 1.2) * 0.015, hz: 0.06 }),
      her: (t, o) => ({ ...go(o, 0.36, 2.7), ...arms(o, [0.34, 1.0, 0.12], [0.36, 0.86, 0.14]), yaw: Math.PI - 0.1, hx: -0.18 + S(t * 1.2 + 0.6) * 0.015, hz: 0.34 * ease((t - 0.35) / 0.5), lean: 0.09 * ease((t - 0.35) / 0.5) }), blend: 0.4,
    },
    build(k) {
      const N = 1100, sky = k.dots(N, true, true), tones = ['#ffffff', '#cfe0ff', '#a8c4ff', '#fff0d0', '#ffd8b0'].map(k.inv), stars = [], trail = k.dots(40, false, true), h = (i, q) => { const x = S(i * 127.1 + q * 311.7) * 43758.5453; return x - Math.floor(x); };
      // two in five lie in a band that crosses from the lower left to the upper right
      for (let i = 0; i < N; i++) { const band = i % 5 < 2, u = h(i, 1) * 2 - 1, w = (h(i, 2) + h(i, 3) + h(i, 4) - 1.5) * 0.3; stars.push({ x: band ? u * 0.56 - w * 0.4 : u * 0.52, y: band ? u * 0.17 - 0.27 + w * 0.8 : i % 10 < 9 ? h(i, 2) * 0.42 - 0.5 : h(i, 2) - 0.5, z: h(i, 5), c: i % 11 === 0 ? 3 : i % 17 === 0 ? 4 : i % 3, ph: h(i, 6) * 6.28, v: 2 + h(i, 7) * 5, go: h(i, 8), come: h(i, 9) }); }
      const hills = new k.THREE.Mesh(new k.THREE.PlaneGeometry(1, 1), new k.THREE.ShaderMaterial({ uniforms: { size: { value: new k.THREE.Vector2() }, unit: { value: 1 }, on: { value: 0 }, near: { value: k.inv('#141c3c') }, back: { value: k.inv('#24366c') }, mist: { value: k.inv('#4c64a0') } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec2 size; uniform float unit, on; uniform vec3 near, back, mist; varying vec2 v;
          float bayer(vec2 p){ int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0)); float m[16] = float[16](0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.); return (m[x + y * 4] + 0.5) / 16.0; }
          float ridge(float x, float s){ return 0.55 * sin(x * 0.7 + s) + 0.35 * sin(x * 1.63 + s * 2.3) + 0.16 * sin(x * 3.9 + s) + 0.07 * sin(x * 9.1 + s * 3.0); }
          void main(){ vec2 p = (floor(v * size) + 0.5 - size * 0.5) * unit; float a = p.y - (1.1 + ridge(p.x, 1.4) * 0.9) + (1.0 - on) * 5.0, b = p.y - (-0.3 + ridge(p.x * 1.2, 4.1) * 0.8) + (1.0 - on) * 5.0; if (a > 0.0 && b > 0.0) discard;
            float th = bayer(gl_FragCoord.xy) - 0.5, fade = floor(clamp((p.y + 4.4) / 4.0, 0.0, 1.0) * 6.0 + th * 0.8 + 0.5) / 6.0; if (fade <= 0.01) discard; gl_FragColor = vec4(mix(mist, b <= 0.0 ? near : back, fade), 0.0); }` }));
      const grad = k.view.sky.children.find((c) => c.material?.uniforms?.moonC)?.material.uniforms, night = ['#121c4c', '#28407e', '#5a76b0'].map(k.inv); hills.layers.set(1); hills.frustumCulled = false; k.root.add(hills); const v = new k.THREE.Vector3(), mid = k.at(0, -9, -2.2);
      return (s) => {
        const { W, H, u } = k.view, on = s.calm ? 1 : clamp01(s.a / 0.5); hills.position.copy(mid); hills.quaternion.copy(k.view.camera.quaternion); hills.scale.set(W * u, 13, 1); const U = hills.material.uniforms; U.size.value.set(W, 13 / u); U.unit.value = u; U.on.value = s.calm ? s.out : ease((s.a - 0.18) / 0.42) * s.out; hills.visible = U.on.value > 0.02;
        if (grad) ['a', 'b', 'c'].forEach((c, i) => grad[c].value.lerp(night[i], on * s.out));                // a bluer, deeper night than the evening's
        // the lamps are turned down, the windows glow only a little
        const dim = 1 - 0.62 * s.out * on; for (const l of k.island.lamps) l.intensity *= dim * 0.8; k.island.door.intensity *= dim; for (const m of [k.island.red, k.island.blue]) m.color.multiplyScalar(mixTo(1, 0.62, 1 - (dim - 0.38) / 0.62)); for (const l of k.root.parent.children) if (l.isLight && !l.isPointLight) l.intensity *= mixTo(1, l.isHemisphereLight ? 0.62 : 0.7, s.out * on);
        stars.forEach((q, i) => { const out = s.out * 1.02 > q.go && s.a * 2.4 > q.come - (s.calm ? 2 : 0), tw = 0.62 + 0.38 * S(s.now * q.v + q.ph), big = q.z > 0.965 ? 3 : q.z > 0.8 ? 2 : 1; sky.set(i, Math.round(q.x * W), Math.round(q.y * H), out ? (big === 3 && tw < 0.6 ? 2 : big) * s.dot : 0, tones[q.c], (big === 1 ? 0.9 : 1.15) * tw + 0.15); }); sky.touch();
        // one falls, from beside the picture down to the left
        const c = (s.a - 0.75) / 0.62, [x0, y0] = s.px(v.copy(k.at(-1.9, -7.2, 3.4))), [x1, y1] = s.px(v.copy(k.at(-7.2, -7.2, 0.4))); for (let i = 0; i < 40; i++) { const q = c - i * 0.0085, live = q > 0 && c < 1.25 && q < 1 && !s.calm; trail.set(i, Math.round(mixTo(x0, x1, q)), Math.round(mixTo(y0, y1, q)), live ? (i < 3 ? 3 : i < 14 ? 2 : 1) * s.dot : 0, tones[i < 6 ? 0 : i < 20 ? 1 : 2], (1.8 - i * 0.035) * (c > 1 ? 0.5 : 1)); } trail.touch();
      };
    },
  },
  // two rust-red trees like flames, a dark pond with lily pads, and a slow walk arm in arm
  redwood: {
    hide: ['mat', 'yut', 'mortars', 'pine'],
    ground: [{ kind: 'water', at: [0.1, 4.55, 3.1, 1.32], time: 0.5, colours: ['#3c5060', '#2a3a4a', '#8ca4ac'] }, earth(0, 2.12, 1.95, 1.0)],
    pair: {
      both: (t, o) => { const g = clamp01(t / 2.1), b = Math.abs(S(t * 6.2)), y = 0.5; return { ...go(o, (o < 0 ? -0.95 : -0.2) + g * 0.95, (o < 0 ? 2.12 : 1.86) + g * 0.45), ...arms(o, o < 0 ? [0.34, 0.98, 0.3] : [0.42, 1.0, 0.26], [0.42, 0.86, 0.16 + S(t * 6.2) * 0.12]), yaw: y, hop: b * 0.045, lean: S(t * 6.2) * 0.03, hz: o < 0 ? -0.06 : 0.14, hy: o < 0 ? 0.16 : -0.3, eyes: o < 0 ? 'happy' : 'open', mouth: 'smile' }; },
    },
    build(k) {
      const trees = [put(k, k.part('redwood_tall'), -4.35, -0.75, 0), put(k, k.part('redwood_low'), -3.3, 0.35, 0, 1)], rail = put(k, k.part('redwood_rail'), 0, 3.12, 0.02);
      const pads = [[-1.5, 4.2, 1.15, 0], [-0.9, 4.55, 0.9, 2], [-1.35, 4.8, 1.0, 4], [0.9, 4.25, 1.1, 1], [1.5, 4.4, 1.2, 3], [0.25, 5.1, 1.1, 5], [-0.35, 5.35, 0.85, 2.5], [1.0, 4.85, 0.9, 0.7], [2.05, 4.1, 0.9, 5.2], [-2.05, 4.15, 0.95, 1.6], [0.05, 4.3, 0.8, 3.7]].map(([r, f, z, turn]) => { const p = k.at(r, f, 0.02); return [p.x, p.y, p.z, turn, z]; }), pad = k.many('redwood_pad', pads);
      const n = 34, leaf = k.many('redwood_leaf', Array.from({ length: n }, () => [0, 0, 0]), { fine: true }), o = new k.THREE.Object3D();
      return (s) => {
        trees.forEach((t, i) => { const p = Math.max(1e-3, s.pop(i * 0.1, 0.5)); t.scale.set(p, p, p); t.rotation.z = S(s.now * 1.3 + i) * 0.012; }); rail.scale.set(1, Math.max(1e-3, s.pop(0.08)), 1); pad.grow((i) => s.pop(0.2 + (i % 5) * 0.05), (i) => [S(s.now * 1.2 + i) * 0.03, 0]);
        const t = s.calm ? 0 : s.now;
        for (let i = 0; i < n; i++) { const rest = i % 3 === 0, a = (i * 0.618 + t * 0.3) % 1, r = -4.6 + ((i * 0.382) % 1) * 7.2, f = rest ? 4.0 + ((i * 0.27) % 1) * 1.1 : 0.6 + ((i * 0.271) % 1) * 4; if (rest) o.position.copy(k.at(r * 0.45 + S(t * 0.5 + i) * 0.05, f, 0.09)); else o.position.copy(k.at(r + a * 1.7 + S(a * 9 + i) * 0.25, f, 4.6 * (1 - a))); o.rotation.set(rest ? 0 : S(t * 3 + i) * 0.9, i + (rest ? 0 : t * 1.5), rest ? 0 : C(t * 2.6 + i) * 0.9); o.scale.setScalar(Math.max(1e-4, 1.15 * s.out * clamp01(s.a * 4 - 0.2))); o.updateMatrix(); leaf.setMatrixAt(i, o.matrix); } leaf.instanceMatrix.needsUpdate = true;
      };
    },
  },
  // up on a wooden deck, stairs folding down in front, the wide river and its red bridge behind
  stairs: {
    hide: ['mat', 'yut', 'mortars', 'flowers'], ground: earth(0, 2.85, 2.1, 1.9),
    pair: {
      him: (t, o) => ({ ...go(o, -0.46, 2.3), ...arms(o, [0.5, 1.1, -0.05], [0.44, 0.86, 0.2]), hz: -0.2 * ease((t - 0.35) / 0.35), lean: -0.08 * ease((t - 0.35) / 0.35), hop: Math.abs(S(t * 5)) * 0.015, eyes: 'happy', mouth: 'open' }),
      her: (t, o) => ({ ...go(o, 0.42, 2.36), ...arms(o, [0.3, 0.95, 0.3], [0.66, 1.55 * ease((t - 0.3) / 0.3) + 0.84 * (1 - ease((t - 0.3) / 0.3)), 0.38]), hz: 0.22 * ease((t - 0.35) / 0.35), lean: 0.09 * ease((t - 0.35) / 0.35), hop: Math.abs(S(t * 5 + 0.4)) * 0.015, eyes: 'open', mouth: t > 0.6 ? 'open' : 'smile' }),
    },
    build(k) {
      const back = put(k, k.group(), 0, -7.2, -3.35); k.part('stairs_far', back); lit(k, 'stairs_water', back); const city = k.part('stairs_city', back), bridge = k.part('stairs_bridge', back); city.position.set(0, 0, -4.4); bridge.position.set(2.45, 0.7, -1.55); bridge.rotation.y = 0.12; bridge.scale.setScalar(1.12); far(back);
      const deck = put(k, k.group(), 0, 2.2, 0.02); k.part('stairs_deck', deck); k.part('stairs_rail', deck); fine(k.part('stairs_bars', deck));
      return (s) => { const p = Math.max(1e-3, s.pop(0, 0.36)); deck.scale.set(1, p, 1); const wide = Math.max(1e-3, s.pop(0.02, 0.45)); back.scale.set(1, wide, wide); city.scale.set(1, Math.max(1e-3, s.pop(0.12, 0.5)), 1); raise(k, 1.27 * p); };
    },
  },
  // the yard is a hard court: a rally over the net
  tennis: {
    hide: ['mat', 'yut', 'mortars', 'flowers', 'sheep'],
    ground: { kind: 'plain', at: [0, 1, 8, 8], box: true, time: 0.4, colours: ['#3a8a70', '#36846c', '#3e9074'] },
    pair: { both: tennis, blend: 0.3 },
    build(k) {
      const X = 1.62, Z = 1.82, court = k.part('tennis_court'), net = k.group(); fine(k.part('tennis_net', net)); k.part('tennis_tape', net); court.position.set(X, 0.07, Z); net.position.set(X, 0.12, Z);
      const racket = (who) => { const g = new k.THREE.Group(), i = new k.THREE.Group(); g.add(i); k.part('tennis_racket_' + who, i); fine(k.part('tennis_strings', i)); k.hold(who === 'his' ? 'him' : 'her', 'R', g); return i; }, his = racket('his'), hers = racket('hers'); k.wear('her', k.part('tennis_visor', null));
      const ball = k.mesh(new k.THREE.SphereGeometry(0.14, 10, 8), k.glow('#e4ff4c', 1.25)), A = k.at(0.4, 1.3, 1.92), B = k.at(-0.72, 4.15, 1.3), tail = k.dots(16), lime = k.inv('#e8ff70'), white = k.inv('#ffffff'), v = new k.THREE.Vector3(), w = new k.THREE.Vector3(); let hits = 0;
      const where = (a, to) => { const q = (a - HIT) / SWAP + 8, n = Math.floor(q), u = q - n, [p, r] = n % 2 ? [B, A] : [A, B]; return to.lerpVectors(p, r, u).setY(mixTo(p.y, r.y, u) + 4 * 0.62 * u * (1 - u)); };
      return (s) => {
        court.scale.setScalar(Math.max(1e-3, s.pop(0, 0.4))); raise(k, 0.05 * s.out); net.scale.set(1, Math.max(1e-3, s.pop(0.1)), 1);
        for (const [r, first] of [[his, HIT + SWAP], [hers, HIT]]) { const q = swing(s.a, first); r.rotation.set(0, (r === his ? -0.3 : 0.15) + q * 1.05, q < 0 ? 1.3 : 1.3 - q * 1.1, 'YXZ'); r.scale.setScalar(Math.max(1e-3, 1.15 * s.pop(0.05))); }
        const a = s.calm ? HIT + 0.25 : s.a; where(a, ball.position);  ball.scale.setScalar(Math.max(1e-3, s.out * clamp01(s.a * 8)));
        const n = Math.floor((s.a - HIT) / SWAP + 1), c = (s.a - HIT) % SWAP; if (n > hits && n - hits < 2 && !s.calm) k.sound.tone(420, 0.06, 0.07, { type: 'triangle', to: 180 }); hits = n;
        for (let i = 0; i < 8; i++) { const [x, y] = s.px(where(a - 0.018 * (i + 1.5), w)); tail.set(i, Math.round(x), Math.round(y), s.out > 0.9 && s.a > 0.15 && !s.calm ? (i < 3 ? 2 : 1) * s.dot : 0, lime, 1 - i * 0.08); }
        const [x, y] = s.px(v.copy(n % 2 ? A : B)); for (let i = 0; i < 8; i++) { const e = (i / 8) * 6.28, d = (5 + c * 60) * s.k; tail.set(8 + i, Math.round(x + C(e) * d), Math.round(y + S(e) * d), s.a > HIT && c > 0 && c < 0.12 && s.out > 0.9 && !s.calm ? s.dot * 2 : 0, white, 1.4); } tail.touch();
      };
    },
  },
};
