import '@fontsource/jua/400.css';
import './ui/style.css';
import './ui/plates.css';
import { dressButtons } from './ui/plates.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { PixelPipeline, PERSON } from './engine/pixel.js';
import { PALETTES } from './engine/palettes.js';
import { View, SHOTS, mixShot } from './engine/view.js';
import { Sound } from './engine/audio.js';
import { awake, fullscreen } from './engine/phone.js';
import { LOOKS_BY_NAME, mixLook } from './world/looks.js';
import { Sky, Dots } from './world/sky.js';
import { Fireworks } from './world/fireworks.js';
import { Island, Money, MORTARS } from './world/island.js';
import { Couple } from './world/couple.js';
import { Seasons } from './world/seasons.js';
import { Stage } from './world/stage.js';
import { Village } from './world/village.js';
import { Card } from './world/card.js';
import { Photos } from './recap/photos.js';
import { Recap, Album } from './recap/recap.js';
import { UI } from './ui/ui.js';
import { Lanterns } from './ui/lanterns.js';
import { decode } from './personal.js';
import { script } from './content/messages.js';
import { SCENES } from './world/scenes/index.js';
import { T, CARD, SPREAD, DANCE, CAMERA, LOOKS, BURSTS, between, clamp01, span } from './timeline.js';

const Q = new URLSearchParams(location.search), CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const card = decode(location.hash), words = script(card, { defaultLink: !location.hash }), sound = new Sound();
// where we are: cover, card (it opens), film (t runs), year (the pictures; t stands still, pt runs), ask, dance, end (each with its own clock, pt)
const at = { phase: 'cover', t: 0, pt: 0, now: 0 };
const ui = new UI(words, { open, yes: () => go('dance'), again, dodge: (n, last) => (last ? sound.poof() : sound.boing()), mute: (m) => sound.mute(m), phase: (p) => { if (p === 'end') awake.off(); else if (p === 'ask') awake.off(120000); else awake.on(); } });
dressButtons(document.getElementById('ui'));
addEventListener('hashchange', () => location.reload());

// the wait before the card. The shares are the sizes of the files, in 100 KB; nobody waits longer than PATIENCE, from the moment the page was asked for, for what can also come later
const PATIENCE = 20000, load = new Lanterns(words.lamps), got = { world: load.part(7), card: load.part(3), sound: load.part(12), photos: load.part(card.key ? 42 : 0), props: load.part(card.key ? 12 : 0) };
const late = new Promise((r) => setTimeout(r, PATIENCE - performance.now())); let fetched; const models = new Promise((r) => (fetched = r));

// the font comes in small pieces, each fetched when one of its letters is first shown: ask for all of them now, or a rare letter shows in another font for a moment
const letters = (text) => Promise.resolve(document.fonts?.load('20px Jua', text)).catch(() => {}), spoken = letters(Object.values(words).flat().join(''));

// the pictures of the year, if the link has the key to them
const photos = new Photos(card.key); let recap = null, album = null, told = null, seen = false, shown; const ready3d = new Promise((r) => (shown = r));
const opened = photos.open().then((ok) => {
  if (!ok) return; recap = new Recap(photos, sound, words); album = new Album(photos, words);
  for (const id of ['recap', 'album']) dressButtons(document.getElementById(id));
  document.getElementById('end').classList.add('two'); const b = document.getElementById('leaf'); b.hidden = false; b.textContent = words.leaf; b.onclick = () => album.open(b);
  told = letters(photos.list.map((p) => p.words + p.place).join('') + '0123456789월·');
});

const canvas = document.getElementById('view');
let world = null;
boot().catch(flat).then(() => { fetched(); shown(world); });
// what the card needs comes first, the pictures and the props after it
const rest = [spoken, ready3d.then((w) => w?.palettes), opened.then(() => told), Promise.all(Object.values(sound.raw)).then(() => got.sound()), Promise.all([opened, models]).then(() => recap && photos.load(got.photos)).then(() => got.photos()), Promise.all([ready3d, opened]).then(([w]) => recap && w?.stage.load(got.props)).then(() => got.props())];
ready3d.then((w) => w && Promise.race([Promise.allSettled(rest), late])).then(() => load.end());

function flat(e) { console.warn('3D is not available here, showing the picture instead', e); document.documentElement.classList.add('flat'); world = null; ui.ready(); if (at.phase !== 'cover') ui.still(); }

async function boot() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  Object.assign(renderer, { autoClear: false }); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap; renderer.shadowMap.autoUpdate = false;
  const pipe = new PixelPipeline(renderer, PALETTES), view = new View(renderer, pipe, canvas), scene = new THREE.Scene();
  if (+Q.get('px')) view.art = +Q.get('px');
  scene.add(view.sky, view.front);
  let gltf, model;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  try { [gltf, model] = await Promise.race([Promise.all([['models/world.glb', got.world], ['models/card.glb', got.card]].map(([f, done]) => loader.loadAsync(f).then((g) => (done(), g)))), new Promise((_, no) => setTimeout(no, 25000, 'the model took too long'))]); } catch (e) { return flat(e); } fetched();
  const parts = {}, paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => { if (o.isMesh) parts[o.name] = o; });
  for (const m of Object.values(parts)) { m.removeFromParent(); m.material = paint; m.castShadow = m.receiveShadow = true; }
  // the couple are marked as people, so the last pass keeps them clean: no dither, no haze over the hair
  const cloth = Object.assign(paint.clone(), { blending: THREE.NoBlending, opacity: PERSON });
  for (const n in parts) if (/^[mw]_/.test(n)) parts[n].material = cloth;
  // faces: even colour, soft shading, lit a little from within, and no shadow edge across them
  const face = new THREE.MeshLambertMaterial({ color: new THREE.Color(1.02, 0.98, 1.06), vertexColors: true, side: THREE.DoubleSide, emissive: 0xffc4b4, emissiveIntensity: 0.22, blending: THREE.NoBlending, opacity: PERSON });
  for (const n of ['m_skin', 'w_skin']) { const g = parts[n].geometry.clone(); g.computeVertexNormals(); Object.assign(parts[n], { geometry: g, material: face, receiveShadow: false }); }
  const S = THREE.MathUtils, hemi = new THREE.HemisphereLight(), key = new THREE.DirectionalLight(), fill = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight(), flash = new THREE.DirectionalLight(0xffffff, 0);
  key.castShadow = true; key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, near: 1, far: 40 }); key.shadow.bias = -0.001; key.shadow.normalBias = 0.05;
  scene.add(hemi, key, fill, rim, flash);
  const sky = new Sky(view), fw = new Fireworks(view), island = new Island(parts, scene, view), couple = new Couple(parts, scene), money = new Money(parts, scene), seasons = new Seasons(view), stage = new Stage({ view, scene, island, couple, paint, sound, warm: ready });
  const village = new Village(view, scene, island.paper), cards = {};
  model.scene.traverse((o) => { if (o.isMesh) cards[o.name] = o; }); const front = new Card(cards, view, scene);
  scene.traverse((o) => { if (o.isLight) o.layers.enableAll(); });                 // the grass is drawn in its own pass
  const V = (x, y, z) => new THREE.Vector3(x, y, z), flatDir = V(0, 0, 0);
  const NONE = [0, 0, 0, 0, 0], heart = new Dots(12 * 60); view.front.add(heart); heart.position.z = 12;
  world = { renderer, pipe, view, scene, fw, sky, couple, stage };

  function shotNow() {
    if (at.phase === 'cover') return SHOTS.door;
    if (at.phase === 'card') return mixShot(SHOTS.door, SHOTS.village, span(at.pt, SPREAD - 0.4, CARD - 0.4));
    if (at.phase === 'dance' || at.phase === 'end') return SHOTS.ask;
    if (at.phase === 'year' && recap) return mixShot(SHOTS.wide, SHOTS.year, recap.season(at.pt).into);
    const [a, b, k] = between(CAMERA, at.t); return mixShot(SHOTS[a.shot], SHOTS[b.shot], k);
  }
  function hearts(on, look) {
    let n = 0; const rows = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
    if (on) for (let i = 0; i < 7; i++) {
      const life = 3.4, a = (at.pt * 0.9 + i * 0.49) % life; if (at.pt < i * 0.4) continue;
      const x = Math.round(Math.sin(i * 2.4) * view.W * 0.3 + Math.sin(a * 2 + i) * 5), y = Math.round(-view.H * 0.2 + a * view.H * 0.13), s = (a < 0.15 || a > life - 0.25 ? 1 : 2) * Math.max(1, Math.round(view.k));
      rows.forEach((r, j) => [...r].forEach((c, k) => { if (c === 'x') heart.set(n++, x + (k - 3) * s, y - j * s, s, sky.pinks[j < 2 && k === 1 ? 2 : 1], 1.1); }));
    }
    while (n < heart.n) heart.set(n++, 0, 0, 0); heart.touch();
  }

  // Shaders, models and palettes are made ready behind the lanterns: done at first sight, each of them stops the picture for a moment, just as the island moves.
  // What comes too late for that is left for its first sight.
  function ready(roots) { if (!load.up && at.phase !== 'cover') return; pipe.warm(roots, scene, view.camera); draw(); }
  async function palettes() { for (const name of ['dawn', 'day', ...(card.key ? ['seasons', 'polar'] : [])]) { await new Promise((r) => setTimeout(r, 16)); pipe.prepare(name); } }

  let aurora = 0;
  function draw() {
    const { t, pt, now } = at, year = at.phase === 'year' && recap ? recap.season(pt) : null, start = at.phase === 'cover' || at.phase === 'card', film = start || at.phase === 'film' || year;
    const [la, lb, lk] = between(LOOKS, t); let look = mixLook(LOOKS_BY_NAME[la.look], LOOKS_BY_NAME[lb.look], lk);
    if (year) { const to = LOOKS_BY_NAME[year.to], there = mixLook(LOOKS_BY_NAME[year.from], to, year.k); if (year.into < 1) look = mixLook({ ...look, palette: 'night' }, { ...there, palette: to.palette }, year.into); else look = there; }
    const [item, a, left] = year ? recap.showing(pt) : [null, 0, 0], opts = SCENES[item?.map] ?? {}; aurora += ((year && (opts.aurora || (!item && year.w[4])) ? year.into * year.w[4] : 0) - aurora) * (Q.has('hold') ? 1 : 0.08);
    seasons.update(year ? year.w.map((x) => x * year.into) : NONE, now, aurora, opts.still, CALM); if (year) recap.draw(pt);
    const shot = shotNow(); view.apply(shot);
    village.update(start || at.phase === 'film', t, at.phase === 'card' ? pt : start ? 0 : CARD, now, CALM);
    front.update(start, at.phase === 'card' ? pt : 0, now, CALM);
    const F = flatDir.set(view.dir.x, 0, view.dir.z).normalize(), R = view.right;
    hemi.color.copy(look.hemiSky); hemi.groundColor.copy(look.hemiGround); hemi.intensity = look.hemi;
    key.color.copy(look.key); key.intensity = look.keyI; key.position.set(0, 11, 0).addScaledVector(R, -9).addScaledVector(F, 5); key.shadow.intensity = 0.66;
    fill.color.copy(look.fill); fill.intensity = look.fillI; fill.position.copy(view.dir).multiplyScalar(20);
    rim.color.copy(look.rim); rim.intensity = look.rimI; rim.position.set(0, 7, 0).addScaledVector(R, 4).addScaledVector(F, -11);
    couple.year = recap?.poses; couple.update(t, start ? 'cover' : at.phase, pt, now, S.degToRad(shot.yaw));
    const zoom = SHOTS.wide.w / shot.w, mort = MORTARS.map((m) => view.toPx(m));
    sky.update(t, now, look, zoom, CALM);
    flash.intensity = fw.update(t, now, mort) * (look.stars > 0.3 ? 0.9 : 0.25); flash.color.copy(fw.tint); flash.position.set(0, 9, 0).addScaledVector(F, 3);
    island.update(t, film ? 'film' : at.phase, pt, now, look, flash.intensity);
    if (item) stage.update(item, a, left, now, CALM); else stage.off();
    money.update(at.phase === 'dance' ? clamp01(pt * 2) : at.phase === 'end' ? clamp01(1 - pt) : 0, at.phase === 'dance' ? pt : 9 + pt, view);
    hearts(at.phase === 'end', look);
    pipe.final.uniforms.uSat.value = look.sat; pipe.final.uniforms.uBloom.value = look.bloom; pipe.usePalettes(look.from, look.to, look.mix);
    pipe.render(scene, view.camera);
  }
  Object.assign(world, { draw });

  // a slower phone gets bigger pixels. If they do not help, the browser itself is holding the pace (battery saver: 30 a second), and the fine ones come back
  let slow = 0, frames = 0, last = 0, tried = null, settled = false, warm = false;
  function pace(ms) {
    if (ms > 200 || settled || Q.has('hold')) return; frames++; slow += ms; if (frames < 45) return;
    const avg = slow / frames; frames = slow = 0;
    if (!warm) { warm = true; return; }                                                            // the first moments are always slow
    if (tried && avg > tried.avg * 0.9) { view.art = tried.art; view.resize(); settled = true; return; }
    tried = null; if (avg <= 30) return;
    const art = view.art; while (view.art > 230) { view.art = Math.round(view.art * 0.8); if (view.resize()) { tried = { art, avg }; return; } }
  }

  const fit = () => { if (view.resize() && recap?.held) draw(); };
  view.resize(); addEventListener('resize', fit); new ResizeObserver(fit).observe(document.documentElement);   // some in-app browsers change size without saying so
  // a phone may take the 3D away while another app is in front, and give it back after: wait a little before settling for the still picture
  let lost = false, wait = 0;
  const giveUp = () => { clearTimeout(wait); if (lost && !document.hidden) wait = setTimeout(() => { if (lost && world) flat('context lost'); }, 4000); };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; renderer.setAnimationLoop(null); giveUp(); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; clearTimeout(wait); if (world) renderer.setAnimationLoop(loop); });
  document.addEventListener('visibilitychange', giveUp);
  const loop = (ms) => {
    const raw = ms - last, dt = Math.min(0.1, raw / 1000); last = ms;
    if (load.up) return;                               // nothing to see behind the lanterns, and the scenes are being built: no time to judge the pace
    // Keep the displayed frame and both clocks still while the viewer holds.
    if (at.phase === 'year' && recap.held) return;
    pace(raw);
    if (!Q.has('hold')) step(dt);
    draw();
  };
  renderer.setAnimationLoop(loop);
  draw(); ready([scene]); world.palettes = palettes();
  try { await Promise.race([spoken, new Promise((r) => setTimeout(r, 2500))]); } catch {}
  ui.ready();

  // drag to look round, tap for fireworks at night, petals by day
  let down = null, held = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (held) return;
    if (at.phase === 'year') {
      held = { id: e.pointerId, start: performance.now() };
      recap.hold(true);
    } else down = { x: e.clientX, y: e.clientY, d: view.drag, moved: false };
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 9) down.moved = true; if (down.moved && at.phase !== 'cover') world.want = S.clamp(down.d - (dx / innerWidth) * 90, -38, 38); });
  const lift = (e) => {
    if (held) {
      if (held.id !== e.pointerId) return;
      const short = performance.now() - held.start < 280;
      held = null;
      recap.hold(false);
      if (short && e.type === 'pointerup' && at.phase === 'year') at.pt = recap.skip(at.pt);
      return;
    }
    if (down && !down.moved && at.phase !== 'cover' && e.type === 'pointerup') {
      const x = e.clientX / view.s - view.W / 2, y = view.H / 2 - e.clientY / view.s;
      if (at.t > T.fire && at.t < T.dawn - 1) fw.tap(x, y, at.now);
      else if (at.t > T.turn) { sky.petalBurst(x, y, at.now); sound.pop(); }
    }
    down = null; if (world) world.want = 0;
  };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('lostpointercapture', lift);
}

// ------------------------------------------------------------------ time
const cues = [[T.fire, () => { sound.bell(1568, 0.16); sound.loop('box', 0.55, 1); }], [T.thanks, () => sound.loop('box', 0.4, 2)], [T.dawn, () => sound.loop('box', 0.32, 2)],
  [T.sun + 1, () => sound.loop('birds', 0.5, 4)], [T.turn, () => sound.loop('box', 0.5, 2)], [T.turn + 0.6, () => sound.sparkle(0.05)], [T.bow + 3, () => sound.bell(523, 0.1)],
  ...BURSTS.flatMap(([b, x, , , , , big]) => [[b - 0.78, () => big && sound.whistle()], [b, () => sound.bang(big ? 0.55 : 0.16, x * 0.7)]])].sort((a, b) => a[0] - b[0]);
let cue = 0;

function open() {
  sound.start(); sound.sparkle(0.05); sound.unfold(); sound.loop('box', 0.42, 2); awake.on(); fullscreen();
  if (!world) return setTimeout(() => ui.still(), SPREAD * 1000 + 1200);
  at.phase = 'card'; at.t = at.pt = 0; cue = 0; seen = false;
}
function go(phase) {
  at.phase = phase; at.pt = 0; ui.phase(phase); if (phase === 'year') { seen = true; recap.start(); } else if (recap?.on) recap.stop();
  if (phase === 'ask') sound.fanfare();
  if (phase === 'dance') { sound.stop('box', 0.5); sound.stop('birds', 0.5); sound.loop('polka', 0.62, 0.2); sound.sparkle(0.08); }
  if (phase === 'end') { sound.loop('polka', 0.2, 1.2); sound.fanfare(); }
}
function again() { awake.on(); fullscreen(); sound.stop('polka', 0.6); sound.stop('birds', 0.5); sound.loop('box', 0.42, 2); ui.reset(); if (!world) return ui.still(); at.phase = 'card'; at.t = 0; at.pt = SPREAD; cue = 0; seen = false; }

function step(dt) {
  at.now += dt; at.pt = at.phase === 'year' ? recap.step(at.pt, dt) : at.pt + dt;
  if (world) { const w = world.want ?? 0, v = world.view; v.drag += (w - v.drag) * Math.min(1, dt * (w ? 12 : 3)); if (Math.abs(v.drag) < 0.05 && !w) v.drag = 0; }
  if (at.phase === 'card' && at.pt >= CARD) { at.phase = 'film'; at.t = 0; }
  if (at.phase === 'film') {
    at.t += dt;
    if (at.t >= T.year && !seen && recap) { at.t = T.year; go('year'); }                          // before the cues: the first whistle waits for the pictures too
    while (at.phase === 'film' && cue < cues.length && at.t >= cues[cue][0]) cues[cue++][1]();
    if (at.t >= T.ask + 0.7) go('ask');
  }
  if (at.phase === 'year' && at.pt >= recap.end) { go('film'); at.t = T.year; }
  if (at.phase === 'dance' && at.pt > DANCE) go('end');
  ui.time(at.phase, at.t, at.pt);
}
document.addEventListener('visibilitychange', () => sound.pause(document.hidden));
addEventListener('pointerup', () => { sound.wake(); awake.again(); });

// for checking: ?t=22 jumps, ?phase=dance&p=3 goes to the scenes after the film, ?hold stops the clock
window.__ny = { at, get recap() { return recap; }, seek(t, phase = 'film', p = 0) { load.leave(); ui.skipCover(); seen = t >= T.year; if (phase === 'year') { if (at.phase !== 'year') recap.start(); seen = true; } else if (recap?.on) recap.stop(); Object.assign(at, { phase, t: phase === 'film' ? t : phase === 'year' ? T.year : phase === 'card' ? 0 : T.ask + 1, pt: p, now: t + p }); cue = cues.findIndex((c) => c[0] > at.t); if (cue < 0) cue = cues.length; ui.phase(phase); ui.time(phase, at.t, at.pt); world?.draw?.(); }, get world() { return world; } };
if (Q.has('t') || Q.has('phase')) {
  const phase = Q.get('phase') || 'film';
  Promise.all([ready3d, phase === 'year' ? opened : null]).then(() => {
    if (!world) return;
    if (phase === 'year' && !recap) window.__ny.seek(T.year);
    else window.__ny.seek(+Q.get('t') || 0, phase, +Q.get('p') || 0);
    document.title = 'ready';
  });
}
