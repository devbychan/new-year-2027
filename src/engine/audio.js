// Two recordings, three bangs and birdsong; bells, whistles and pops are synthesised.
const FILES = { box: 'audio/box.m4a', polka: 'audio/polka.m4a', b1: 'audio/bang1.m4a', b2: 'audio/bang2.m4a', b3: 'audio/bang3.m4a', birds: 'audio/birds.m4a' };
export class Sound {
  constructor() { this.raw = Object.fromEntries(Object.entries(FILES).map(([k, u]) => [k, fetch(u).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).catch(() => null)])); this.buf = {}; this.on = true; this.playing = {}; }
  start() {                                           // must run inside a tap
    if (this.ctx) return; try { navigator.audioSession.type = 'ambient'; } catch {}      // an iPhone with the ringer off stays silent, even while the clip in phone.js plays
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C(); this.out = c.createGain(); this.out.gain.value = this.on ? 1 : 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; this.out.connect(lim).connect(c.destination);
    c.resume?.();
    for (const k in this.raw) this.raw[k].then((a) => a && c.decodeAudioData(a)).then((b) => { if (b) { this.buf[k] = b; const w = this.wait?.[k]; if (w) { delete this.wait[k]; this.loop(k, w.v, w.fade); } } }).catch(() => {});
  }
  wake() { if (this.ctx && this.ctx.state !== 'running' && !document.hidden) this.ctx.resume(); }     // after a call or another app took the sound
  mute(m) { this.on = !m; if (this.ctx) this.out.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.05); }
  pause(p) { if (this.ctx) p ? this.ctx.suspend() : this.ctx.resume(); }
  loop(k, v, fade = 1) {
    if (!this.ctx) return; if (!this.buf[k]) { (this.wait ??= {})[k] = { v, fade }; return; }
    const t = this.ctx.currentTime; let p = this.playing[k];
    if (!p) { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buf[k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(this.out); s.start(); p = this.playing[k] = { s, g }; }
    p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(v, t, fade / 3);
  }
  stop(k, fade = 1) { if (this.wait) delete this.wait[k]; const p = this.playing[k]; if (!p) return; delete this.playing[k]; const t = this.ctx.currentTime; p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0, t, fade / 3); p.s.stop(t + fade * 2); }
  stopAll() { for (const k of Object.keys(this.playing)) this.stop(k, 0.3); this.wait = {}; }
  bang(v = 0.5, pan = 0) { const b = this.buf['b' + (1 + Math.floor(Math.random() * 3))]; if (!this.ctx || !b) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = 0.9 + Math.random() * 0.2; g.gain.value = v; const p = this.ctx.createStereoPanner?.(); if (p) { p.pan.value = pan; s.connect(g).connect(p).connect(this.out); } else s.connect(g).connect(this.out); s.start(); }
  tone(f, v, d, { type = 'sine', to = f, at = 0, attack = 0.005 } = {}) { if (!this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + 0.05); }
  bell(f = 880, v = 0.2) { for (const [m, a, d] of [[1, 1, 1.8], [2.01, 0.5, 1.1], [3.02, 0.22, 0.7], [4.7, 0.1, 0.35]]) this.tone(f * m, v * a, d); }
  whistle(v = 0.035) { this.tone(700, v, 0.75, { to: 1900, attack: 0.1 }); }
  sparkle(v = 0.05) { [1568, 2093, 2637, 3136].forEach((f, i) => this.tone(f, v, 0.5, { at: i * 0.07 })); }
  heartbeat() { for (const at of [0, 0.24, 0.95, 1.19]) this.tone(96, at % 0.95 ? 0.16 : 0.22, 0.16, { to: 52, at }); }
  unfold() { [523, 659, 784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.07, 1.1, { at: 0.35 + i * 0.12 })); [1319, 1760, 2093, 2637].forEach((f, i) => this.tone(f, 0.04, 1.3, { at: 1.7 + i * 0.1 })); }
  flip() { this.tone(1500, 0.018, 0.05, { type: 'triangle', to: 620 }); this.tone(330, 0.035, 0.07, { type: 'triangle', to: 180, at: 0.03 }); }
  pop() { this.tone(520, 0.16, 0.12, { type: 'triangle', to: 220 }); }
  boing() { this.tone(260, 0.16, 0.22, { type: 'triangle', to: 760 }); }
  poof() { this.tone(900, 0.12, 0.35, { type: 'triangle', to: 110 }); }
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, i === 3 ? 0.7 : 0.2, { type: 'triangle', at: i * 0.11 })); }
}
